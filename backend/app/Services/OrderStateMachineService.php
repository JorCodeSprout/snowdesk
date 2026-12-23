<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\StateTransition;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class OrderStateMachineService
{
    public function __construct(private readonly AuditService $auditService) {}

    /**
     * @var array<string, list<string>>
     */
    private const ALLOWED_TRANSITIONS = [
        OrderStatus::PENDING->value => [
            OrderStatus::DELIVERED->value,
            OrderStatus::PARTIAL_USE->value,
            OrderStatus::POSTPONED->value,
            OrderStatus::NO_SHOW->value,
            OrderStatus::CANCELLATION_REQUESTED->value,
        ],
        OrderStatus::DELIVERED->value => [
            OrderStatus::PARTIAL_USE->value,
            OrderStatus::POSTPONED->value,
            OrderStatus::CANCELLATION_REQUESTED->value,
        ],
        OrderStatus::PARTIAL_USE->value => [
            OrderStatus::DELIVERED->value,
            OrderStatus::POSTPONED->value,
            OrderStatus::REFUNDED->value,
        ],
        OrderStatus::POSTPONED->value => [
            OrderStatus::PENDING->value,
            OrderStatus::DELIVERED->value,
            OrderStatus::PARTIAL_USE->value,
            OrderStatus::CANCELLATION_REQUESTED->value,
            OrderStatus::REFUNDED->value,
        ],
        OrderStatus::NO_SHOW->value => [
            OrderStatus::DELIVERED->value,
            OrderStatus::PARTIAL_USE->value,
            OrderStatus::POSTPONED->value,
            OrderStatus::CANCELLATION_REQUESTED->value,
            OrderStatus::REFUNDED->value,
        ],
        OrderStatus::CANCELLATION_REQUESTED->value => [
            OrderStatus::PENDING->value,
            OrderStatus::REFUNDED->value,
        ],
        OrderStatus::REFUNDED->value => [
            OrderStatus::PENDING->value,
            OrderStatus::PARTIAL_USE->value,
            OrderStatus::POSTPONED->value,
            OrderStatus::REFUNDED->value,
        ],
    ];

    /**
     * @var list<string>
     */
    private const ADMIN_ONLY_TARGETS = [
        OrderStatus::REFUNDED->value,
    ];

    public function transition(
        Order $order,
        OrderStatus $targetStatus,
        User $user,
        ?string $reason = null,
        ?string $observations = null,
        ?string $adminPassword = null,
        ?string $ipAddress = null
    ): Order {
        $fromStatus = $order->status;
        $isRefundedSource = $fromStatus === OrderStatus::REFUNDED;
        $isOverride = false;

        if ($isRefundedSource || in_array($targetStatus->value, self::ADMIN_ONLY_TARGETS, true)) {
            if (! $user->isAdmin()) {
                throw ValidationException::withMessages([
                    'status' => ['🔒 Solo lectura · Reembolsado o acción restringida a Elena (administración).'],
                ]);
            }
        }

        if ($isRefundedSource) {
            if (! $adminPassword || ! Hash::check($adminPassword, $user->password)) {
                $this->auditService->record(
                    action: 'admin_override_transition_failed',
                    userId: $user->id,
                    targetType: Order::class,
                    targetId: $order->id,
                    metadata: ['from' => $fromStatus->value, 'to' => $targetStatus->value],
                );

                throw ValidationException::withMessages([
                    'admin_password' => ['Debes confirmar la contraseña vigente de Elena para modificar un pedido en Dinero Devuelto.'],
                ]);
            }

            $isOverride = true;
        }

        $allowed = self::ALLOWED_TRANSITIONS[$fromStatus->value] ?? [];
        if (! in_array($targetStatus->value, $allowed, true)) {
            throw ValidationException::withMessages([
                'status' => ["Transición no permitida de {$fromStatus->value} a {$targetStatus->value}."],
            ]);
        }

        if ($fromStatus === OrderStatus::CANCELLATION_REQUESTED && $targetStatus === OrderStatus::REFUNDED) {
            $eligibleDate = Carbon::parse($order->end_date)->addDays(2)->startOfDay();
            if (now()->startOfDay()->lt($eligibleDate)) {
                throw ValidationException::withMessages([
                    'status' => ["La aprobación final de cancelación solo está habilitada a partir de Fecha fin + 2 días ({$eligibleDate->toDateString()})."],
                ]);
            }
        }

        return DB::transaction(function () use (
            $order,
            $fromStatus,
            $targetStatus,
            $user,
            $reason,
            $observations,
            $isOverride,
            $ipAddress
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

            if ($targetStatus === OrderStatus::DELIVERED) {
                foreach ($order->persons as $person) {
                    if ($person->days_used === 0) {
                        $person->update(['days_used' => $person->days_reserved]);
                    }
                }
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

            $this->auditService->record(
                action: $isOverride ? 'admin_override_order_transition' : 'order_status_changed',
                userId: $user->id,
                targetType: Order::class,
                targetId: $order->id,
                metadata: [
                    'order_number' => $order->order_number,
                    'from_status' => $fromStatus->value,
                    'to_status' => $targetStatus->value,
                    'is_admin_override' => $isOverride,
                ],
                request: null
            );

            return $order->fresh(['persons', 'transitions']);
        });
    }
}