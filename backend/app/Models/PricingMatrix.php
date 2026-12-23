<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PricingMatrix extends Model
{
    protected $table = 'pricing_matrix';

    protected $fillable = [
        'category_key',
        'days',
        'price_cents',
    ];
}