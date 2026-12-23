<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\StateTransition;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function index(Request $request): JsonResponse
    {
        $isSimulation = filter_var($request->query('simulation', false), FILTER_VALIDATE_BOOLEAN);

        $orders = Order::query()
            ->with('persons')
            ->where('is_simulation', $isSimulation)
            ->orderBy('start_date')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 25));

        return response()->json([
            'data' => OrderResource::collection($orders),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $order = DB::transaction(function () use ($validated, $request) {
            $order = Order::create([
                'order_number' => strtoupper(trim($validated['order_number'])),
                'client_name' => trim($validated['client_name']),
                'start_date' => $validated['start_date'],
                'end_date' => $validated['end_date'],
                'status' => OrderStatus::PENDING,
                'created_at_real' => $validated['created_at_real'] ?? now(),
                'total_paid_cents' => $validated['total_paid_cents'],
                'general_notes' => $validated['general_notes'] ?? null,
                'is_simulation' => (bool) ($validated['is_simulation'] ?? false),
            ]);

            foreach ($validated['persons'] as $person) {
                $order->persons()->create([
                    'person_identifier' => strtoupper($person['person_identifier']),
                    'gamma' => $person['gamma'],
                    'equipment_type' => $person['equipment_type'],
                    'days_reserved' => $person['days_reserved'],
                    'days_used' => $person['days_used'] ?? 0,
                    'days_postponed' => $person['days_postponed'] ?? 0,
                    'days_to_refund' => $person['days_to_refund'] ?? 0,
                    'has_helmet' => $person['has_helmet'],
                    'individual_notes' => $person['individual_notes'] ?? null,
                ]);
            }

            StateTransition::create([
                'order_id' => $order->id,
                'user_id' => $request->user()->id,
                'from_status' => OrderStatus::PENDING->value,
                'to_status' => OrderStatus::PENDING->value,
                'reason' => 'Creación de reserva',
                'observations' => $order->general_notes,
                'is_admin_override' => false,
                'created_at' => now(),
            ]);

            return $order->load(['persons', 'transitions']);
        });

        $this->auditService->record(
            action: 'order_created',
            userId: $request->user()->id,
            targetType: Order::class,
            targetId: $order->id,
            metadata: [
                'order_number' => $order->order_number,
                'persons_count' => $order->persons->count(),
                'is_simulation' => $order->is_simulation,
            ],
            request: $request
        );

        return response()->json(['data' => new OrderResource($order)], 201);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load(['persons', 'transitions.user']);

        return response()->json(['data' => new OrderResource($order)]);
    }

    public function updatePersons(Request $request, Order $order): JsonResponse
    {
        $user = $request->user();
        $isOverride = false;

        if ($order->isRefunded()) {
            if (! $user->isAdmin()) {
                return response()->json([
                    'message' => '🔒 Solo lectura · Reembolsado. No tienes permisos para modificar este pedido.',
                ], 403);
            }

            $passwordCheck = $request->validate([
                'admin_password' => ['required', 'string'],
            ]);

            if (! Hash::check($passwordCheck['admin_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'admin_password' => ['La contraseña de Elena no es válida para desbloquear un pedido reembolsado.'],
                ]);
            }

            $isOverride = true;
        }

        $validated = $request->validate([
            'general_notes' => ['nullable', 'string', 'max:2000'],
            'persons' => ['required', 'array', 'min:1', 'max:20'],
            'persons.*.id' => ['required', 'integer', 'exists:order_persons,id'],
            'persons.*.days_used' => ['required', 'integer', 'min:0'],
            'persons.*.days_postponed' => ['required', 'integer', 'min:0'],
            'persons.*.days_to_refund' => ['required', 'integer', 'min:0'],
            'persons.*.has_helmet' => ['required', 'boolean'],
            'persons.*.individual_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($order, $validated, $user, $isOverride) {
            if (array_key_exists('general_notes', $validated)) {
                $order->general_notes = $validated['general_notes'];
                $order->save();
            }

            foreach ($validated['persons'] as $personData) {
                $person = $order->persons()->where('id', $personData['id'])->firstOrFail();

                if (($personData['days_used'] + $personData['days_postponed']) > $person->days_reserved) {
                    throw ValidationException::withMessages([
                        'persons' => ["La suma de días usados y aplazados en {$person->person_identifier} no puede superar los días reservados ({$person->days_reserved})."],
                    ]);
                }

                $person->update([
                    'days_used' => $personData['days_used'],
                    'days_postponed' => $personData['days_postponed'],
                    'days_to_refund' => $personData['days_to_refund'],
                    'has_helmet' => $personData['has_helmet'],
                    'individual_notes' => $personData['individual_notes'] ?? null,
                ]);
            }

            if ($isOverride) {
                StateTransition::create([
                    'order_id' => $order->id,
                    'user_id' => $user->id,
                    'from_status' => $order->status->value,
                    'to_status' => $order->status->value,
                    'reason' => 'Modificación excepcional en Dinero Devuelto confirmada con contraseña de Elena',
                    'observations' => $validated['general_notes'] ?? null,
                    'is_admin_override' => true,
                    'created_at' => now(),
                ]);
            }
        });

        if ($isOverride) {
            $this->auditService->record(
                action: 'admin_override_refunded_order',
                userId: $user->id,
                targetType: Order::class,
                targetId: $order->id,
                metadata: ['order_number' => $order->order_number],
                request: $request
            );
        }

        return response()->json([
            'data' => new OrderResource($order->fresh(['persons', 'transitions'])),
        ]);
    }
}