<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('employee_code', 10)->nullable()->unique()->after('email');
            $table->string('role', 20)->default('employee')->index()->after('employee_code');
            $table->boolean('is_active')->default(true)->after('role');
            $table->string('email')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['employee_code', 'role', 'is_active']);
            $table->string('email')->nullable(false)->change();
        });
    }
};