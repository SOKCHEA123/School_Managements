<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ការកំណត់ប្រព័ន្ធ
        if (!Schema::hasTable('settings')) {
            Schema::create('settings', function (Blueprint $table) {
                $table->id();
                $table->string('key')->unique();
                $table->text('value')->nullable();
                $table->timestamps();
            });
        }

        // ប្រវត្តិចូលប្រើប្រាស់
        if (!Schema::hasTable('activity_logs')) {
            Schema::create('activity_logs', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('users')) {
                    $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('user_id')->nullable()->index();
                }

                $table->string('action')->index();
                $table->text('description')->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->timestamps();
                $table->index('created_at');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('activity_logs')) {
            Schema::dropIfExists('activity_logs');
        }

        if (Schema::hasTable('settings')) {
            Schema::dropIfExists('settings');
        }
    }
};