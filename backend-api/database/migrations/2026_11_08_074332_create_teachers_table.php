<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('teachers')) {
            Schema::create('teachers', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->string('teacher_code')->unique();
                $table->string('full_name_km');
                $table->string('full_name_en')->nullable();
                $table->string('name')->nullable();
                $table->enum('gender', ['male', 'female'])->index();
                $table->string('phone', 50)->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('teachers')) {
            Schema::dropIfExists('teachers');
        }
    }
};