<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\AuditService;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'login'    => ['required', 'string', 'max:120'], // código (ej. S02) o email (solo admin)
            'email'    => ['nullable', 'string', 'max:120'],
            'code'     => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $login = trim((string) ($data['login'] ?? $data['email'] ?? $data['code'] ?? ''));

        if ($login === '') {
            throw ValidationException::withMessages([
                'login' => ['Debes indicar correo o código de acceso.'],
            ]);
        }

        $esEmail = str_contains($login, '@');

        $user = $esEmail
            ? User::where('email', mb_strtolower($login))->first()
            : User::where('employee_code', strtoupper($login))->first();

        // Bloqueo explícito: sub_admin NUNCA puede iniciar sesión con correo
        if ($esEmail && $user?->isSubAdmin()) {
            return response()->json([
                'message' => 'El rol sub_admin debe acceder con código de acceso y contraseña, no con correo.',
            ], 403);
        }

        if (! $user || ! $user->is_active || ! Hash::check($data['password'], $user->password)) {
            return response()->json([
                'message' => 'Credenciales no válidas.',
            ], 401);
        }

        // Doble candado para sub_admin: exige employee_code no vacío
        if ($user->isSubAdmin() && blank($user->employee_code)) {
            return response()->json([
                'message' => 'La cuenta sub_admin no tiene código de acceso asignado.',
            ], 403);
        }

        $token = $user->createToken('snowdesk-api')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => $this->formatUser($user),
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'token'    => ['required', 'string'],
            'email'    => ['required', 'email'],
            'password' => ['required', 'string', 'min:10', 'confirmed'],
        ]);

        $normalizedEmail = Str::lower($credentials['email']);
        $user = User::query()->where('email', $normalizedEmail)->first();

        if ($user && ! $user->isAdmin()) {
            return response()->json([
                'message' => 'El restablecimiento por correo solo está habilitado para la cuenta de Elena.',
            ], 403);
        }

        $status = Password::broker()->reset(
            $credentials,
            function (User $user, string $password) use ($request): void {
                $user->forceFill([
                    'password'       => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                // Revoca tokens activos de Sanctum para cerrar sesiones anteriores
                $user->tokens()->delete();

                event(new PasswordReset($user));

                $this->auditService->record(
                    action: 'admin_password_reset_completed',
                    userId: $user->id,
                    targetType: User::class,
                    targetId: $user->id,
                    metadata: [],
                    request: $request
                );
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => __($status),
                'errors'  => ['email' => [__($status)]],
            ], 422);
        }

        return response()->json([
            'message' => 'Contraseña actualizada correctamente.',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->auditService->record('logout', $user?->id, User::class, $user?->id, [], $request);
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Sesión cerrada correctamente.']);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($request->hasAny(['email', 'employee_code', 'role'])) {
            return response()->json([
                'message' => 'No está permitido modificar el correo electrónico, el código de acceso ni el rol.',
            ], 403);
        }

        $validated = $request->validate([
            'name'             => ['sometimes', 'required', 'string', 'min:2', 'max:120'],
            'current_password' => ['required_with:password', 'string'],
            'password'         => ['sometimes', 'required', 'string', 'min:8', 'max:128', 'confirmed'],
        ]);

        if (isset($validated['name'])) {
            $user->name = $validated['name'];
        }

        if (isset($validated['password'])) {
            if (! Hash::check($validated['current_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'current_password' => ['La contraseña actual no es correcta.'],
                ]);
            }
            $user->password = $validated['password'];
        }

        $user->save();

        $this->auditService->record(
            action: 'profile_updated',
            userId: $user->id,
            targetType: User::class,
            targetId: $user->id,
            metadata: ['updated_fields' => array_keys($validated)],
            request: $request
        );

        return response()->json(['user' => $this->formatUser($user)]);
    }

    public function forgotPasswordAdminOnly(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = User::query()
            ->where('email', strtolower($validated['email']))
            ->first();

        if (! $user || ! $user->isAdmin()) {
            $this->auditService->record(
                action: 'password_recovery_rejected',
                userId: $user?->id,
                metadata: ['email' => strtolower($validated['email'])],
                request: $request
            );

            return response()->json([
                'message' => 'La recuperación de contraseña está restringida exclusivamente a la cuenta de administración (Elena) mediante su correo registrado.',
            ], 403);
        }

        Password::sendResetLink(['email' => $user->email]);

        $this->auditService->record(
            action: 'admin_password_recovery_sent',
            userId: $user->id,
            targetType: User::class,
            targetId: $user->id,
            request: $request
        );

        return response()->json([
            'message' => 'Si el correo corresponde a la cuenta de Elena, se ha enviado el enlace de recuperación.',
        ]);
    }

    public function verifyAdminPassword(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user?->isAdmin()) {
            return response()->json(['message' => 'Acceso denegado.'], 403);
        }

        $validated = $request->validate([
            'password' => ['required', 'string'],
        ]);

        if (! Hash::check($validated['password'], $user->password)) {
            $this->auditService->record(
                action: 'admin_override_password_failed',
                userId: $user->id,
                targetType: User::class,
                targetId: $user->id,
                request: $request
            );

            throw ValidationException::withMessages([
                'password' => ['La contraseña de administración no es correcta.'],
            ]);
        }

        $this->auditService->record(
            action: 'admin_override_password_verified',
            userId: $user->id,
            targetType: User::class,
            targetId: $user->id,
            request: $request
        );

        return response()->json(['verified' => true]);
    }

    private function formatUser(User $user): array
    {
        return [
            'id'            => $user->id,
            'name'          => $user->name,
            'email'         => $user->isAdmin() ? $user->email : null,
            'employee_code' => $user->employee_code,
            'role'          => $user->role->value,
            'is_active'     => $user->is_active,
        ];
    }
}