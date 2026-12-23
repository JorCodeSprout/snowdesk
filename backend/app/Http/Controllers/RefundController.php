<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\RefundRecord;
use App\Services\AuditService;
use App\Services\OrderStateService;
use App\Services\RefundCalculatorService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RefundController extends Controller
{
    public function __construct(
        private readonly RefundCalculatorService $calculator,
        private readonly OrderStateService $stateService,
        private readonly AuditService $auditService
    ) {}

    public function preview(Request $request, Order $order): JsonResponse
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json([
                'message' => 'Solo Elena puede consultar o calcular reembolsos y comprobantes.',
            ], 403);
        }

        return response()->json([
            'breakdown' => $this->calculator->calculateOrderBreakdown($order),
        ]);
    }

    public function approve(Request $request, Order $order): JsonResponse
    {
        $user = $request->user();

        if (! $user?->isAdmin()) {
            return response()->json([
                'message' => 'Solo Elena puede aprobar devoluciones o pasar pedidos a Dinero Devuelto.',
            ], 403);
        }

        $validated = $request->validate([
            'refund_method' => ['nullable', 'string', 'max:50'],
            'observations' => ['nullable', 'string', 'max:2000'],
            'admin_password' => ['nullable', 'string'],
        ]);

        if ($order->status === OrderStatus::CANCELLATION_REQUESTED) {
            $minApprovalDate = CarbonImmutable::parse($order->end_date)->addDays(2)->startOfDay();
            if (CarbonImmutable::now()->startOfDay()->lt($minApprovalDate)) {
                return response()->json([
                    'message' => 'La solicitud de cancelación aún no cumple Fecha fin + 2 días (' . $minApprovalDate->toDateString() . ').',
                ], 422);
            }
        }

        $breakdown = $this->calculator->calculateOrderBreakdown($order);

        $refundRecord = DB::transaction(function () use ($order, $user, $validated, $breakdown) {
            $this->stateService->transition(
                order: $order,
                targetStatus: OrderStatus::REFUNDED,
                user: $user,
                reason: 'Aprobación de devolución y paso a Dinero Devuelto',
                observations: $validated['observations'] ?? null,
                adminPassword: $validated['admin_password'] ?? null
            );

            $order->update([
                'total_paid_cents' => $breakdown['total_paid_cents'],
                'total_consumed_cents' => $breakdown['total_consumed_cents'],
                'total_refunded_cents' => $breakdown['total_refunded_cents'],
                'approved_by_user_id' => $user->id,
            ]);

            return RefundRecord::updateOrCreate(
                ['order_id' => $order->id],
                [
                    'approved_by_user_id' => $user->id,
                    'frozen_breakdown_json' => $breakdown,
                    'total_refunded_cents' => $breakdown['total_refunded_cents'],
                    'refund_method' => $validated['refund_method'] ?? 'original_method',
                    'created_at' => now(),
                ]
            );
        });

        $this->auditService->record(
            action: 'refund_approved',
            userId: $user->id,
            targetType: Order::class,
            targetId: $order->id,
            metadata: [
                'order_number' => $order->order_number,
                'total_refunded_cents' => $refundRecord->total_refunded_cents,
            ],
            request: $request
        );

        return response()->json([
            'refund_record' => $refundRecord->load('order.persons', 'approvedBy'),
        ], 201);
    }

    public function summary(Request $request): JsonResponse
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json([
                'message' => 'El resumen económico global está restringido exclusivamente a Elena.',
            ], 403);
        }

        $isSimulation = filter_var($request->query('simulation', false), FILTER_VALIDATE_BOOLEAN);

        $totals = Order::query()
            ->where('is_simulation', $isSimulation)
            ->selectRaw('COALESCE(SUM(total_paid_cents), 0) as paid_cents')
            ->selectRaw('COALESCE(SUM(total_consumed_cents), 0) as consumed_cents')
            ->selectRaw('COALESCE(SUM(total_refunded_cents), 0) as refunded_cents')
            ->first();

        return response()->json([
            'summary' => [
                'total_paid_cents' => (int) $totals->paid_cents,
                'total_consumed_cents' => (int) $totals->consumed_cents,
                'total_refunded_cents' => (int) $totals->refunded_cents,
            ],
        ]);
    }
}