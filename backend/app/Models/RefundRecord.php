<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RefundRecord extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'approved_by_user_id',
        'frozen_breakdown_json',
        'total_refunded_cents',
        'refund_method',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'frozen_breakdown_json' => 'array',
            'created_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }
}