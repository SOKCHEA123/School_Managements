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
                $table->unsignedTinyInteger('grade_level')->index();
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

                $table->unsignedTinyInteger('month'); // 1 to 12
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

        if (!Schema::hasTable('attendances')) {
            Schema::create('attendances', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('students')) {
                    $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('student_id')->index();
                }

                if (Schema::hasTable('classrooms')) {
                    $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('classroom_id')->index();
                }

                if (Schema::hasTable('teachers')) {
                    $table->foreignId('recorded_by_teacher_id')->constrained('teachers')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('recorded_by_teacher_id')->index();
                }

                $table->date('date')->index();
                $table->enum('session', ['morning', 'afternoon']);
                $table->enum('status', ['present', 'absent', 'permission', 'late'])->index();
                $table->timestamps();

                $table->unique(
                    ['student_id', 'date', 'session'],
                    'unique_student_daily_attendance'
                );
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('attendances')) {
            Schema::dropIfExists('attendances');
        }

        if (Schema::hasTable('grades')) {
            Schema::dropIfExists('grades');
        }

        if (Schema::hasTable('subjects')) {
            Schema::dropIfExists('subjects');
        }
    }
};