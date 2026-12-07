<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('classrooms')) {
            Schema::create('classrooms', function (Blueprint $table) {
                $table->id();
                $table->string('name'); // e.g. "12A", "10 Science 1"
                $table->unsignedTinyInteger('grade_level')->index(); // 7 - 12
                $table->string('room_number', 50)->nullable();
                $table->enum('stream', ['none', 'science', 'social_science'])->default('none')->index();

                if (Schema::hasTable('academic_years')) {
                    $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('academic_year_id')->index();
                }

                if (Schema::hasTable('teachers')) {
                    $table->foreignId('homeroom_teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('homeroom_teacher_id')->nullable()->index();
                }

                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('classrooms')) {
            Schema::dropIfExists('classrooms');
        }
    }
};