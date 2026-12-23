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
        $sanitized = collect($metadata)
            ->except(['password', 'current_password', 'new_password', 'password_confirmation'])
            ->all();

        return AuditLog::create([
            'user_id' => $userId,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'metadata' => $metadata,
            'ip_address' => $request?->ip(),
            'created_at' => now(),
        ]);
    }
}