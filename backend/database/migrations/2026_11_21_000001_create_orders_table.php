<?php

use App\Enums\OrderStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 50)->unique();
            $table->string('client_name', 255);
            $table->date('start_date')->index();
            $table->date('end_date')->index();
            $table->string('status', 30)->default(OrderStatus::PENDING->value)->index();
            $table->timestamp('created_at_real');
            $table->integer('total_paid_cents')->default(0);
            $table->integer('total_consumed_cents')->nullable();
            $table->integer('total_refunded_cents')->nullable();
            $table->timestamp('cancellation_requested_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->text('general_notes')->nullable();
            $table->foreignId('approved_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_simulation')->default(false)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};