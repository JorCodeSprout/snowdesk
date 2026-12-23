<?php

namespace Database\Seeders;

use App\Models\PricingMatrix;
use Illuminate\Database\Seeder;

class PricingMatrixSeeder extends Seeder
{
    public function run(): void
    {
        // Sustituye los importes en céntimos por los valores oficiales de tu tabla (1 a 7 días)
        $categories = [
            'media_equipo_completo' => [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0, 6 => 0, 7 => 0],
            'alta_equipo_completo'  => [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0, 6 => 0, 7 => 0],
            'infantil_equipo_completo'=> [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0, 6 => 0, 7 => 0],
            'snowboard_completo'    => [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0, 6 => 0, 7 => 0],
        ];

        foreach ($categories as $categoryKey => $daysMap) {
            foreach ($daysMap as $days => $priceCents) {
                PricingMatrix::updateOrCreate(
                    ['category_key' => $categoryKey, 'days' => $days],
                    ['price_cents' => $priceCents]
                );
            }
        }
    }
}