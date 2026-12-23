<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\StateTransition;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class OrderStateService
{
    public function __construct(private readonly AuditService $auditService) {}

    public function transition(
        Order $order,
        OrderStatus $targetStatus,
        User $user,
        ?string $reason = null,
        ?string $observations = null,
        ?string $adminPassword = null,
        ?CarbonImmutable $effectiveNow = null
    ): Order {
        $isOverride = false;

        if ($order->isRefunded()) {
            if (! $user->isAdmin()) {
                throw ValidationException::withMessages([
                    'status' => ['🔒 Solo lectura · Reembolsado. No tienes permisos para cambiar este pedido.'],
                ]);
            }

            if (! $adminPassword || ! Hash::check($adminPassword, $user->password)) {
                throw ValidationException::withMessages([
                    'admin_password' => ['Debes introducir tu contraseña actual de Elena para modificar un pedido en Dinero Devuelto.'],
                ]);
            }

            $isOverride = true;
        }

        if ($targetStatus === OrderStatus::REFUNDED && ! $user->isAdmin()) {
            throw ValidationException::withMessages([
                'status' => ['Solo Elena puede pasar un pedido a Dinero Devuelto.'],
            ]);
        }

        if (
            $order->status === OrderStatus::CANCELLATION_REQUESTED
            && $targetStatus === OrderStatus::REFUNDED
        ) {
            $now = $effectiveNow ?? CarbonImmutable::now();
            $minApprovalDate = CarbonImmutable::parse($order->end_date)->addDays(2)->startOfDay();

            if ($now->startOfDay()->lt($minApprovalDate)) {
                throw ValidationException::withMessages([
                    'status' => ['La cancelación no puede aprobarse hasta alcanzar Fecha fin + 2 días (' . $minApprovalDate->toDateString() . ').'],
                ]);
            }
        }

        $fromStatus = $order->status;

        $updated = DB::transaction(function () use (
            $order,
            $targetStatus,
            $fromStatus,
            $user,
            $reason,
            $observations,
            $isOverride
        ) {
            $updates = ['status' => $targetStatus];

            if ($targetStatus === OrderStatus::CANCELLATION_REQUESTED) {
                $updates['cancellation_requested_at'] = now();
                if ($reason !== null) {
                    $updates['cancellation_reason'] = $reason;
                }
            }

            if ($targetStatus === OrderStatus::REFUNDED) {
                $updates['approved_by_user_id'] = $user->id;
            }

            $order->update($updates);

            StateTransition::create([
                'order_id' => $order->id,
                'user_id' => $user->id,
                'from_status' => $fromStatus->value,
                'to_status' => $targetStatus->value,
                'reason' => $reason,
                'observations' => $observations,
                'is_admin_override' => $isOverride,
                'created_at' => now(),
            ]);

            return $order->fresh(['persons', 'transitions']);
        });

        $this->auditService->record(
            action: $isOverride ? 'admin_override_status_change' : 'order_status_changed',
            userId: $user->id,
            targetType: Order::class,
            targetId: $order->id,
            metadata: [
                'from_status' => $fromStatus->value,
                'to_status' => $targetStatus->value,
                'is_admin_override' => $isOverride,
            ]
        );

        return $updated;
    }

    public function deliverAll(Order $order, User $user, ?string $observations = null, ?string $adminPassword = null): Order
    {
        $this->guardRefundedOverride($order, $user, $adminPassword);

        return DB::transaction(function () use ($order, $user, $observations) {
            foreach ($order->persons as $person) {
                $person->update([
                    'days_used' => $person->days_reserved,
                    'days_postponed' => 0,
                    'days_to_refund' => 0,
                ]);
            }

            return $this->transition($order, OrderStatus::DELIVERED, $user, 'Entrega completa (100%)', $observations);
        });
    }

    public function restoreMax(Order $order, User $user, ?string $observations = null, ?string $adminPassword = null): Order
    {
        $allowedStatuses = [
            OrderStatus::CANCELLATION_REQUESTED,
            OrderStatus::PARTIAL_USE,
            OrderStatus::POSTPONED,
            OrderStatus::NO_SHOW,
        ];

        if (! $order->isRefunded() && ! in_array($order->status, $allowedStatuses, true)) {
            throw ValidationException::withMessages([
                'order' => ['Restaurar valores al máximo solo está disponible en Solicitud Cancelación, Uso Parcial, Aplazamientos y No-Show.'],
            ]);
        }

        $this->guardRefundedOverride($order, $user, $adminPassword);

        return DB::transaction(function () use ($order, $user, $observations) {
            foreach ($order->persons as $person) {
                $person->update([
                    'days_used' => $person->days_reserved,
                    'days_postponed' => 0,
                    'days_to_refund' => 0,
                ]);
            }

            return $this->transition(
                $order,
                OrderStatus::DELIVERED,
                $user,
                'Restauración de valores al máximo',
                $observations,
                null
            );
        });
    }

    public function useOneDayPostponeRest(Order $order, User $user, string $reason, ?string $observations = null, ?string $adminPassword = null): Order
    {
        $this->guardRefundedOverride($order, $user, $adminPassword);

        return DB::transaction(function () use ($order, $user, $reason, $observations) {
            foreach ($order->persons as $person) {
                $used = min(1, $person->days_reserved);
                $postponed = max(0, $person->days_reserved - $used);

                $person->update([
                    'days_used' => $used,
                    'days_postponed' => $postponed,
                ]);
            }

            return $this->transition($order, OrderStatus::POSTPONED, $user, $reason, $observations);
        });
    }

    public function applyPersonQuickPreset(Order $order, int $personId, string $preset, User $user, ?string $adminPassword = null): Order
    {
        $this->guardRefundedOverride($order, $user, $adminPassword);

        return DB::transaction(function () use ($order, $personId, $preset) {
            $person = $order->persons()->where('id', $personId)->firstOrFail();

            if ($preset === 'one_day') {
                $daysUsed = min(1, $person->days_reserved);
            } elseif ($preset === 'zero_days') {
                $daysUsed = 0;
            } elseif ($preset === 'max_days') {
                $daysUsed = $person->days_reserved;
            } else {
                throw ValidationException::withMessages(['preset' => ['Preset no válido.']]);
            }

            $person->update([
                'days_used' => $daysUsed,
                'days_postponed' => max(0, min($person->days_postponed, $person->days_reserved - $daysUsed)),
            ]);

            return $order->fresh(['persons', 'transitions']);
        });
    }

    private function guardRefundedOverride(Order $order, User $user, ?string $adminPassword): void
    {
        if (! $order->isRefunded()) {
            return;
        }

        if (! $user->isAdmin()) {
            throw ValidationException::withMessages([
                'order' => ['🔒 Solo lectura · Reembolsado.'],
            ]);
        }

        if (! $adminPassword || ! Hash::check($adminPassword, $user->password)) {
            throw ValidationException::withMessages([
                'admin_password' => ['Contraseña de Elena requerida para modificar un pedido reembolsado.'],
            ]);
        }
    }
}