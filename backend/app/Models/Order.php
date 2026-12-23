<?php

namespace App\Models;

use App\Enums\OrderStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'client_name',
        'start_date',
        'end_date',
        'status',
        'created_at_real',
        'total_paid_cents',
        'total_consumed_cents',
        'total_refunded_cents',
        'cancellation_requested_at',
        'cancellation_reason',
        'general_notes',
        'approved_by_user_id',
        'is_simulation',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'status' => OrderStatus::class,
            'created_at_real' => 'datetime',
            'cancellation_requested_at' => 'datetime',
            'is_simulation' => 'boolean',
        ];
    }

    public function persons(): HasMany
    {
        return $this->hasMany(OrderPerson::class)->orderBy('id');
    }

    public function transitions(): HasMany
    {
        return $this->hasMany(StateTransition::class)->orderByDesc('created_at');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }

    public function isRefunded(): bool
    {
        return $this->status === OrderStatus::REFUNDED;
    }
}