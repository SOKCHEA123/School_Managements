<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('attendances')) {
            Schema::create('attendances', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('students')) {
                    $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('student_id')->index();
                }

                if (Schema::hasTable('classrooms')) {
                    $table->foreignId('classroom_id')->nullable()->constrained('classrooms')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('classroom_id')->nullable()->index();
                }

                $table->date('date')->index();
                $table->enum('session', ['morning', 'afternoon'])->nullable();
                $table->enum('status', ['present', 'permission', 'absent', 'late'])->default('present')->index();
                $table->string('reason')->nullable();

                if (Schema::hasTable('users')) {
                    $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('recorded_by')->nullable()->index();
                }

                $table->timestamps();

                $table->unique(['student_id', 'date']);
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('attendances')) {
            Schema::dropIfExists('attendances');
        }
    }
};