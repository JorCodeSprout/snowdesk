<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class IncomingEmail extends Model
{
    use HasFactory;

    protected $fillable = [
        'message_id_hash',
        'from_address',
        'subject',
        'received_at',
        'category',
        'status',
        'body_text',
        'meta',
        'error_message',
    ];

    protected function casts(): array
    {
        return [
            'received_at' => 'datetime',
            'meta' => 'array',
        ];
    }

    public function order(): HasOne
    {
        return $this->hasOne(Order::class, 'incoming_email_id');
    }
}