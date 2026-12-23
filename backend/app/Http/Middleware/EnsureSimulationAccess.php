<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSimulationAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $role = $user?->role?->value ?? $user?->role;

        if (! $user || ! in_array($role, ['admin', 'sub_admin'], true)) {
            return response()->json([
                'message' => 'No tienes permisos para ejecutar simulacros.',
            ], 403);
        }

        return $next($request);
    }
}