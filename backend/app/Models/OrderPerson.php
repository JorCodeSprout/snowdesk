<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderPerson extends Model
{
    use HasFactory;

    protected $table = 'order_persons';
    
    protected $fillable = [
        'order_id',
        'person_identifier',
        'gamma',
        'equipment_type',
        'days_reserved',
        'days_used',
        'days_postponed',
        'days_to_refund',
        'has_helmet',
        'has_locker',
        'individual_notes',
    ];

    protected function casts(): array
    {
        return [
            'has_helmet' => 'boolean',
            'has_locker' => 'boolean',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}