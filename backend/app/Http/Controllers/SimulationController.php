<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SimulationController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function seedScenario(Request $request): JsonResponse
    {
        $user = $request->user();

        $order = DB::transaction(function () use ($user) {
            $suffix = strtoupper(Str::random(5));

            $order = Order::create([
                'order_number' => "SIM-{$suffix}",
                'client_name' => "Simulación Grupo {$suffix}",
                'start_date' => now()->subDays(3)->toDateString(),
                'end_date' => now()->subDays(2)->toDateString(),
                'status' => OrderStatus::CANCELLATION_REQUESTED,
                'created_at_real' => now()->subDays(5),
                'total_paid_cents' => 18000,
                'cancellation_requested_at' => now()->subDay(),
                'cancellation_reason' => 'Escenario de prueba de cancelación',
                'general_notes' => 'Pedido generado en modo simulación (aislado).',
                'is_simulation' => true,
            ]);

            $order->persons()->createMany([
                [
                    'person_identifier' => 'P1',
                    'gamma' => 'media',
                    'equipment_type' => 'media_equipo_completo',
                    'days_reserved' => 3,
                    'days_used' => 1,
                    'days_postponed' => 0,
                    'days_to_refund' => 2,
                    'has_helmet' => true,
                    'individual_notes' => 'P1 en simulación.',
                ],
                [
                    'person_identifier' => 'P2',
                    'gamma' => 'alta',
                    'equipment_type' => 'alta_equipo_completo',
                    'days_reserved' => 3,
                    'days_used' => 0,
                    'days_postponed' => 0,
                    'days_to_refund' => 3,
                    'has_helmet' => false,
                    'individual_notes' => 'P2 sin uso en simulación.',
                ],
            ]);

            return $order->load('persons');
        });

        $this->auditService->record(
            action: 'simulation_scenario_created',
            userId: $user->id,
            targetType: Order::class,
            targetId: $order->id,
            metadata: ['order_number' => $order->order_number],
            request: $request
        );

        return response()->json(['data' => $order], 201);
    }

    public function reset(Request $request): JsonResponse
    {
        $user = $request->user();

        $deletedCount = DB::transaction(function () {
            return Order::query()
                ->where('is_simulation', true)
                ->delete();
        });

        $this->auditService->record(
            action: 'simulation_data_reset',
            userId: $user->id,
            metadata: ['deleted_simulated_orders' => $deletedCount],
            request: $request
        );

        return response()->json([
            'message' => 'Datos de simulación eliminados sin afectar pedidos reales.',
            'deleted_orders' => $deletedCount,
        ]);
    }
}