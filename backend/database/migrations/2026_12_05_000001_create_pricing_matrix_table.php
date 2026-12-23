<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pricing_matrix', function (Blueprint $table) {
            $table->id();
            $table->string('category_key', 100);
            $table->integer('days');
            $table->integer('price_cents');
            $table->timestamps();

            $table->unique(['category_key', 'days']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pricing_matrix');
    }
};