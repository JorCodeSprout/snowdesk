<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditService
{
    public function record(
        string $action,
        ?int $userId = null,
        ?string $targetType = null,
        ?int $targetId = null,
        array $metadata = [],
        ?Request $request = null
    ): AuditLog {
        $resolvedUserId = $userId ?? (!app()->runningInConsole() ? auth()->id() : null);

        $sanitized = collect($metadata)
            ->except(['password', 'current_password', 'new_password', 'password_confirmation'])
            ->all();

        if (app()->runningInConsole() && !array_key_exists('source', $sanitized)) {
            $sanitized['source'] = 'cli';
        }

        return AuditLog::create([
            'user_id' => $resolvedUserId,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'metadata' => $sanitized,
            'ip_address' => $request?->ip(),
            'created_at' => now(),
        ]);
    }
}