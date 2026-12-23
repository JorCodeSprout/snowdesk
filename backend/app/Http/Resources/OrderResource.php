<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $isAdmin = $user?->isAdmin() ?? false;

        $payload = [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'client_name' => $this->client_name,
            'start_date' => $this->start_date->toDateString(),
            'end_date' => $this->end_date->toDateString(),
            'status' => $this->status->value,
            'general_notes' => $this->general_notes,
            'cancellation_requested_at' => $this->cancellation_requested_at?->toIso8601String(),
            'cancellation_reason' => $this->cancellation_reason,
            'is_simulation' => $this->is_simulation,
            'is_refunded' => $this->isRefunded(),
            'persons_count' => $this->whenLoaded('persons', fn () => $this->persons->count()),
            'persons' => $this->whenLoaded('persons'),
            'transitions' => $this->whenLoaded('transitions'),
        ];

        if ($isAdmin) {
            $payload['created_at_real'] = $this->created_at_real?->toIso8601String();
            $payload['created_at_real_badge'] = $this->created_at_real
                ? '👑 Reserva hecha: ' . $this->created_at_real->format('d/m/Y H:i')
                : null;
            $payload['total_paid_cents'] = $this->total_paid_cents;
            $payload['total_consumed_cents'] = $this->total_consumed_cents;
            $payload['total_refunded_cents'] = $this->total_refunded_cents;
        }

        return $payload;
    }
}