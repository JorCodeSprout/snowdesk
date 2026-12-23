<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StateTransition extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'user_id',
        'from_status',
        'to_status',
        'reason',
        'observations',
        'is_admin_override',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'is_admin_override' => 'boolean',
            'created_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}