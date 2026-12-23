<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SimulationMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $headerValue = $request->header('X-Simulation-Mode');
        $isSimulation = $headerValue !== null
            ? filter_var($headerValue, FILTER_VALIDATE_BOOLEAN)
            : filter_var($request->query('simulation', false), FILTER_VALIDATE_BOOLEAN);

        $request->attributes->set('is_simulation', $isSimulation);

        return $next($request);
    }
}