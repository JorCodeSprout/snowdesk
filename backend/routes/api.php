<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\OrderBoardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\RefundController;
use App\Http\Controllers\SeasonAnalyticsController;
use App\Http\Controllers\SimulationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ============================================================================
// Autenticación pública (sin token Sanctum; protegida por rate limit)
// ============================================================================

// Login unificado: acepta email (admin) o employee_code (sub_admin / employee)
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

// Solicitud de recuperación de contraseña por correo (restringida a admin)
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPasswordAdminOnly'])->middleware('throttle:5,1');

// Confirmación de restablecimiento con token, email y nueva contraseña (admin)
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');

// ============================================================================
// Rutas autenticadas (requieren Bearer token válido de Laravel Sanctum)
// ============================================================================
Route::middleware('auth:sanctum')->group(function () {
    // Perfil del usuario autenticado (oculta email si no es admin)
    Route::get('/auth/me', function (Request $request) {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->isAdmin() ? $user->email : null,
                'employee_code' => $user->employee_code,
                'role' => $user->role->value,
                'is_active' => (bool) $user->is_active,
            ],
        ]);
    });

    // Cierre de sesión (revoca el token actual)
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Actualización de datos propios del perfil
    Route::patch('/auth/profile', [AuthController::class, 'updateProfile']);

    // ------------------------------------------------------------------------
    // Operativa de mostrador (admin, sub_admin y employee)
    // ------------------------------------------------------------------------
    Route::get('/orders', [OrderController::class, 'index']); // Listado de pedidos
    Route::post('/orders', [OrderController::class, 'store']); // Alta de pedido
    Route::get('/orders/{order}', [OrderController::class, 'show']); // Detalle de pedido
    Route::patch('/orders/{order}/persons', [OrderController::class, 'updatePersons']); // Edición de personas en pedido

    Route::post('/orders/{order}/actions/deliver-all', [OrderBoardController::class, 'deliverAll']); // Entregar todo el pedido
    Route::post('/orders/{order}/actions/restore-max', [OrderBoardController::class, 'restoreMax']); // Restaurar máximo operativo
    Route::post('/orders/{order}/actions/use-one-postpone-rest', [OrderBoardController::class, 'useOneDayPostponeRest']); // Aplicar aplazamiento de 1 día
    Route::post('/orders/{order}/persons/{personId}/preset', [OrderBoardController::class, 'personPreset']); // Aplicar preset por persona
    Route::post('/orders/{order}/status', [OrderBoardController::class, 'changeStatus']); // Cambio de estado del pedido

    // ------------------------------------------------------------------------
    // Gestión de empleados (autorización fina por canManageUsers() en controlador)
    // ------------------------------------------------------------------------
    Route::get('/employees', [EmployeeController::class, 'index']); // Listar empleados
    Route::post('/employees', [EmployeeController::class, 'store']); // Crear empleado / sub_admin

    // ------------------------------------------------------------------------
    // Simulación y pruebas de escenario (admin y sub_admin)
    // ------------------------------------------------------------------------
    Route::middleware('simulation.access')->prefix('simulation')->group(function () {
        Route::post('/scenario', [SimulationController::class, 'seedScenario']); // Cargar escenario de prueba
        Route::post('/reset', [SimulationController::class, 'reset']); // Reiniciar datos simulados
    });

    // ------------------------------------------------------------------------
    // Rutas sensibles: SOLO admin (finanzas, analítica, CSV y verificación)
    // ------------------------------------------------------------------------
    Route::middleware('admin')->group(function () {
        // Re-verificación de contraseña de admin para acciones críticas
        Route::post('/auth/verify-admin-password', [AuthController::class, 'verifyAdminPassword']);

        Route::get('/orders/{order}/refund-preview', [RefundController::class, 'preview']); // Previsualizar reembolso
        Route::post('/orders/{order}/refund-approve', [RefundController::class, 'approve']); // Aprobar reembolso
        Route::get('/economic-summary', [RefundController::class, 'summary']); // Resumen económico

        Route::get('/analytics/progress', [SeasonAnalyticsController::class, 'progress']); // Progreso de temporada
        Route::get('/analytics/alerts', [SeasonAnalyticsController::class, 'alerts']); // Alertas operativas/analíticas
        Route::get('/analytics/export.csv', [SeasonAnalyticsController::class, 'exportCsv']); // Exportación CSV auditada
    });
});