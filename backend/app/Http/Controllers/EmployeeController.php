<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\StoreEmployeeRequest;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function index(Request $request): JsonResponse
    {
        if (! $request->user()?->canManageUsers()) {
            return response()->json(['message' => 'Acceso denegado.'], 403);
        }

        // El sub_admin solo ve empleados; el admin puede ver empleados y sub_admins
        $rolesToList = $request->user()->isAdmin()
            ? [UserRole::EMPLOYEE->value, UserRole::SUB_ADMIN->value]
            : [UserRole::EMPLOYEE->value];

        $columns = $request->user()->isAdmin()
            ? ['id', 'name', 'email', 'employee_code', 'role', 'is_active', 'created_at']
            : ['id', 'name', 'employee_code', 'role', 'is_active', 'created_at'];

        $employees = User::query()
            ->whereIn('role', $rolesToList)
            ->orderBy('role')
            ->orderBy('employee_code')
            ->get($columns);

        return response()->json(['employees' => $employees]);
    }

    public function store(StoreEmployeeRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Siempre se crea con rol EMPLOYEE (ni admin ni sub_admin por esta vía)
        $employee = User::create([
            'name' => trim($validated['name']),
            'employee_code' => strtoupper(trim($validated['employee_code'])),
            'email' => null,
            'password' => $validated['password'],
            'role' => UserRole::EMPLOYEE,
            'is_active' => true,
        ]);

        $this->auditService->record(
            action: 'employee_created',
            userId: $request->user()->id,
            targetType: User::class,
            targetId: $employee->id,
            metadata: [
                'employee_code' => $employee->employee_code,
                'created_by_role' => $request->user()->role->value,
            ],
            request: $request
        );

        return response()->json([
            'employee' => [
                'id' => $employee->id,
                'name' => $employee->name,
                'employee_code' => $employee->employee_code,
                'role' => $employee->role->value,
                'is_active' => $employee->is_active,
            ],
        ], 201);
    }

    public function toggleActive(Request $request, User $employee): JsonResponse
    {
        $actor = $request->user();

        if (! $actor?->canManageUsers()) {
            return response()->json(['message' => 'Acceso denegado.'], 403);
        }

        // Protección: nadie puede desactivar al admin, y un sub_admin solo puede gestionar empleados
        if ($employee->isAdmin() || (! $actor->isAdmin() && ! $employee->isEmployee())) {
            return response()->json(['message' => 'No tienes permisos para modificar esta cuenta.'], 403);
        }

        $employee->is_active = ! $employee->is_active;
        $employee->save();

        // Si se desactiva, revocamos sus tokens activos inmediatamente
        if (! $employee->is_active) {
            $employee->tokens()->delete();
        }

        $this->auditService->record(
            action: $employee->is_active ? 'employee_activated' : 'employee_deactivated',
            userId: $actor->id,
            targetType: User::class,
            targetId: $employee->id,
            metadata: ['employee_code' => $employee->employee_code],
            request: $request
        );

        return response()->json([
            'employee' => [
                'id' => $employee->id,
                'is_active' => $employee->is_active,
            ],
        ]);
    }
}