<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_persons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('person_identifier', 5); // P1 .. P20
            $table->string('gamma', 50); // media, alta, infantil, snowboard
            $table->string('equipment_type', 100);
            $table->integer('days_reserved')->default(1);
            $table->integer('days_used')->default(0);
            $table->integer('days_postponed')->default(0);
            $table->integer('days_to_refund')->default(0);
            $table->boolean('has_helmet')->default(false);
            $table->text('individual_notes')->nullable();
            $table->timestamps();

            $table->unique(['order_id', 'person_identifier']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_persons');
    }
};