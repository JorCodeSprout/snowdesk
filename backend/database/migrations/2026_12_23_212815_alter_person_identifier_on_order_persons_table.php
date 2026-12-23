<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_persons', function (Blueprint $table): void {
            $table->string('person_identifier', 120)->change();
        });
    }

    public function down(): void
    {
        Schema::table('order_persons', function (Blueprint $table): void {
            $table->string('person_identifier', 5)->change();
        });
    }
};