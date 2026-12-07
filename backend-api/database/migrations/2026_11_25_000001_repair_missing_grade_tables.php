<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('subjects')) {
            Schema::create('subjects', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('code')->unique();
                $table->unsignedTinyInteger('grade_level')->default(12)->index();
                $table->unsignedTinyInteger('coefficient')->default(1);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('grades')) {
            Schema::create('grades', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('students')) {
                    $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('student_id')->index();
                }

                if (Schema::hasTable('subjects')) {
                    $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('subject_id')->index();
                }

                if (Schema::hasTable('classrooms')) {
                    $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('classroom_id')->index();
                }

                if (Schema::hasTable('academic_years')) {
                    $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('academic_year_id')->index();
                }

                $table->unsignedTinyInteger('month');
                $table->enum('semester', ['semester_1', 'semester_2'])->index();
                $table->decimal('score', 5, 2);
                $table->boolean('is_locked')->default(false)->index();
                $table->timestamps();

                $table->unique(
                    ['student_id', 'subject_id', 'month', 'academic_year_id'],
                    'unique_student_subject_month_grade'
                );
            });
        }
    }

    public function down(): void
    {
        // Keep repaired tables and their data when rolling back later migrations.
    }
};