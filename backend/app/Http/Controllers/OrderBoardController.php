<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderStateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderBoardController extends Controller
{
    public function __construct(private readonly OrderStateService $stateService) {}

    public function deliverAll(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'observations' => ['nullable', 'string', 'max:2000'],
            'admin_password' => ['nullable', 'string'],
        ]);

        $updated = $this->stateService->deliverAll(
            $order,
            $request->user(),
            $validated['observations'] ?? null,
            $validated['admin_password'] ?? null
        );

        return response()->json(['data' => new OrderResource($updated)]);
    }

    public function restoreMax(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'observations' => ['nullable', 'string', 'max:2000'],
            'admin_password' => ['nullable', 'string'],
        ]);

        $updated = $this->stateService->restoreMax(
            $order,
            $request->user(),
            $validated['observations'] ?? null,
            $validated['admin_password'] ?? null
        );

        return response()->json(['data' => new OrderResource($updated)]);
    }

    public function useOneDayPostponeRest(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:2', 'max:500'],
            'observations' => ['nullable', 'string', 'max:2000'],
            'admin_password' => ['nullable', 'string'],
        ]);

        $updated = $this->stateService->useOneDayPostponeRest(
            $order,
            $request->user(),
            $validated['reason'],
            $validated['observations'] ?? null,
            $validated['admin_password'] ?? null
        );

        return response()->json(['data' => new OrderResource($updated)]);
    }

    public function personPreset(Request $request, Order $order, int $personId): JsonResponse
    {
        $validated = $request->validate([
            'preset' => ['required', 'string', 'in:one_day,zero_days,max_days'],
            'admin_password' => ['nullable', 'string'],
        ]);

        $updated = $this->stateService->applyPersonQuickPreset(
            $order,
            $personId,
            $validated['preset'],
            $request->user(),
            $validated['admin_password'] ?? null
        );

        return response()->json(['data' => new OrderResource($updated)]);
    }

    public function changeStatus(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending,delivered,partial_use,postponed,no_show,cancellation_requested,refunded'],
            'reason' => ['nullable', 'string', 'max:500'],
            'observations' => ['nullable', 'string', 'max:2000'],
            'admin_password' => ['nullable', 'string'],
        ]);

        $updated = $this->stateService->transition(
            $order,
            OrderStatus::from($validated['status']),
            $request->user(),
            $validated['reason'] ?? null,
            $validated['observations'] ?? null,
            $validated['admin_password'] ?? null
        );

        return response()->json(['data' => new OrderResource($updated)]);
    }
}