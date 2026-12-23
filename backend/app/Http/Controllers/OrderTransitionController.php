<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderStateMachineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderTransitionController extends Controller
{
    public function __construct(private readonly OrderStateMachineService $stateMachine) {}

    public function update(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::enum(OrderStatus::class)],
            'reason' => ['nullable', 'string', 'max:1000'],
            'observations' => ['nullable', 'string', 'max:2000'],
            'admin_password' => ['nullable', 'string'],
        ]);

        $updated = $this->stateMachine->transition(
            order: $order,
            targetStatus: OrderStatus::from($validated['status']),
            user: $request->user(),
            reason: $validated['reason'] ?? null,
            observations: $validated['observations'] ?? null,
            adminPassword: $validated['admin_password'] ?? null,
            ipAddress: $request->ip()
        );

        return response()->json(['data' => new OrderResource($updated)]);
    }

    public function bulk(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_ids' => ['required', 'array', 'min:1', 'max:100'],
            'order_ids.*' => ['required', 'integer', 'exists:orders,id'],
            'status' => ['required', 'string', Rule::enum(OrderStatus::class)],
            'reason' => ['nullable', 'string', 'max:1000'],
            'observations' => ['nullable', 'string', 'max:2000'],
            'admin_password' => ['nullable', 'string'],
        ]);

        $targetStatus = OrderStatus::from($validated['status']);
        $orders = Order::query()->with('persons')->whereIn('id', $validated['order_ids'])->get();
        $results = [];

        foreach ($orders as $order) {
            $updated = $this->stateMachine->transition(
                order: $order,
                targetStatus: $targetStatus,
                user: $request->user(),
                reason: $validated['reason'] ?? null,
                observations: $validated['observations'] ?? null,
                adminPassword: $validated['admin_password'] ?? null,
                ipAddress: $request->ip()
            );
            $results[] = new OrderResource($updated);
        }

        return response()->json([
            'updated_count' => count($results),
            'data' => $results,
        ]);
    }
}