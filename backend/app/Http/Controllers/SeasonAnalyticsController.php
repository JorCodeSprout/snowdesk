<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\OrderPerson;
use App\Services\AuditService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SeasonAnalyticsController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function progress(Request $request): JsonResponse
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json([
                'message' => 'El panel de progreso de temporada está restringido exclusivamente a Elena.',
            ], 403);
        }

        $isSimulation = filter_var($request->query('simulation', false), FILTER_VALIDATE_BOOLEAN);

        $ordersQuery = Order::query()->where('is_simulation', $isSimulation);

        if ($request->filled('from_date')) {
            $ordersQuery->whereDate('start_date', '>=', $request->query('from_date'));
        }
        if ($request->filled('to_date')) {
            $ordersQuery->whereDate('end_date', '<=', $request->query('to_date'));
        }

        $orderIds = (clone $ordersQuery)->pluck('id');

        $statusCounts = [];
        foreach (OrderStatus::cases() as $status) {
            $statusCounts[$status->value] = (clone $ordersQuery)
                ->where('status', $status->value)
                ->count();
        }

        $personTotals = OrderPerson::query()
            ->whereIn('order_id', $orderIds)
            ->selectRaw('COUNT(*) as total_persons')
            ->selectRaw('COALESCE(SUM(days_reserved), 0) as days_reserved')
            ->selectRaw('COALESCE(SUM(days_used), 0) as days_used')
            ->selectRaw('COALESCE(SUM(days_postponed), 0) as days_postponed')
            ->selectRaw('COALESCE(SUM(days_to_refund), 0) as days_to_refund')
            ->first();

        $financialTotals = (clone $ordersQuery)
            ->selectRaw('COUNT(*) as total_orders')
            ->selectRaw('COALESCE(SUM(total_paid_cents), 0) as paid_cents')
            ->selectRaw('COALESCE(SUM(total_consumed_cents), 0) as consumed_cents')
            ->selectRaw('COALESCE(SUM(total_refunded_cents), 0) as refunded_cents')
            ->first();

        $daysReserved = (int) ($personTotals->days_reserved ?? 0);
        $daysUsed = (int) ($personTotals->days_used ?? 0);
        $utilizationRate = $daysReserved > 0
            ? round(($daysUsed / $daysReserved) * 100, 1)
            : 0.0;

        return response()->json([
            'progress' => [
                'total_orders' => (int) ($financialTotals->total_orders ?? 0),
                'total_persons' => (int) ($personTotals->total_persons ?? 0),
                'days_reserved' => $daysReserved,
                'days_used' => $daysUsed,
                'days_postponed' => (int) ($personTotals->days_postponed ?? 0),
                'days_to_refund' => (int) ($personTotals->days_to_refund ?? 0),
                'utilization_rate_percent' => $utilizationRate,
                'total_paid_cents' => (int) ($financialTotals->paid_cents ?? 0),
                'total_consumed_cents' => (int) ($financialTotals->consumed_cents ?? 0),
                'total_refunded_cents' => (int) ($financialTotals->refunded_cents ?? 0),
                'by_status' => $statusCounts,
            ],
        ]);
    }

    public function alerts(Request $request): JsonResponse
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json([
                'message' => 'Las alertas de administración están restringidas exclusivamente a Elena.',
            ], 403);
        }

        $isSimulation = filter_var($request->query('simulation', false), FILTER_VALIDATE_BOOLEAN);
        $today = CarbonImmutable::now()->startOfDay();

        $cancellationOrders = Order::query()
            ->where('is_simulation', $isSimulation)
            ->where('status', OrderStatus::CANCELLATION_REQUESTED->value)
            ->orderBy('end_date')
            ->get();

        $alerts = [];

        foreach ($cancellationOrders as $order) {
            $eligibleDate = CarbonImmutable::parse($order->end_date)->addDays(2)->startOfDay();
            $isEligible = $today->gte($eligibleDate);

            $alerts[] = [
                'id' => "cancel-{$order->id}",
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'client_name' => $order->client_name,
                'severity' => $isEligible ? 'ready_to_approve' : 'waiting_window',
                'eligible_date' => $eligibleDate->toDateString(),
                'message' => $isEligible
                    ? "Solicitud de cancelación lista para aprobar (Fecha fin + 2 días alcanzada el {$eligibleDate->toDateString()})."
                    : "Solicitud de cancelación en espera de ventana (disponible a partir de {$eligibleDate->toDateString()}).",
            ];
        }

        $postponedCount = Order::query()
            ->where('is_simulation', $isSimulation)
            ->where('status', OrderStatus::POSTPONED->value)
            ->count();

        if ($postponedCount > 0) {
            $alerts[] = [
                'id' => 'postponed-summary',
                'order_id' => null,
                'order_number' => null,
                'client_name' => null,
                'severity' => 'info',
                'eligible_date' => null,
                'message' => "Hay {$postponedCount} pedido(s) en estado Aplazamientos pendientes de reprogramación o cierre.",
            ];
        }

        return response()->json(['alerts' => $alerts]);
    }

    public function exportCsv(Request $request): StreamedResponse|JsonResponse
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json([
                'message' => 'La exportación de datos está restringida exclusivamente a Elena.',
            ], 403);
        }

        $isSimulation = filter_var($request->query('simulation', false), FILTER_VALIDATE_BOOLEAN);
        $statusFilter = $request->query('status');

        $query = Order::query()
            ->with('persons')
            ->where('is_simulation', $isSimulation)
            ->orderBy('start_date')
            ->orderBy('id');

        if ($statusFilter && $statusFilter !== 'all') {
            $query->where('status', $statusFilter);
        }

        $orders = $query->get();

        $this->auditService->record(
            action: 'season_export_csv',
            userId: $request->user()->id,
            metadata: [
                'is_simulation' => $isSimulation,
                'status_filter' => $statusFilter ?? 'all',
                'rows_exported' => $orders->count(),
            ],
            request: $request
        );

        $filename = 'snowdesk-' . ($isSimulation ? 'simulacion-' : 'temporada-') . now()->format('Y-m-d') . '.csv';

        return response()->streamDownload(function () use ($orders) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM para que Excel abra tildes y caracteres especiales sin problemas
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Pedido',
                'Cliente',
                'Fecha inicio',
                'Fecha fin',
                'Estado',
                'Personas',
                'Dias reservados',
                'Dias usados',
                'Dias aplazados',
                'Pagado (EUR)',
                'Consumido (EUR)',
                'Devuelto (EUR)',
            ], ';');

            foreach ($orders as $order) {
                $persons = $order->persons;
                $daysReserved = $persons->sum('days_reserved');
                $daysUsed = $persons->sum('days_used');
                $daysPostponed = $persons->sum('days_postponed');

                fputcsv($handle, [
                    $order->order_number,
                    $order->client_name,
                    $order->start_date->toDateString(),
                    $order->end_date->toDateString(),
                    $order->status->value,
                    $persons->count(),
                    $daysReserved,
                    $daysUsed,
                    $daysPostponed,
                    number_format(($order->total_paid_cents ?? 0) / 100, 2, ',', ''),
                    number_format(($order->total_consumed_cents ?? 0) / 100, 2, ',', ''),
                    number_format(($order->total_refunded_cents ?? 0) / 100, 2, ',', ''),
                ], ';');
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}