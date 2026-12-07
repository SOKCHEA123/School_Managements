<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // កម្រិតតម្លៃសិក្សា / សេវាកម្ម
        if (!Schema::hasTable('fee_structures')) {
            Schema::create('fee_structures', function (Blueprint $table): void {
                $table->id();

                if (Schema::hasTable('academic_years')) {
                    $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('academic_year_id')->index();
                }

                $table->string('title');
                $table->string('fee_type', 50)->default('tuition')->index();
                $table->unsignedTinyInteger('grade_level')->nullable()->index();
                $table->decimal('amount', 10, 2);
                $table->boolean('is_active')->default(true)->index();
                $table->timestamps();
            });
        }

        // ធាតុលម្អិតក្នុងវិក្កយបត្រ
        if (!Schema::hasTable('invoice_items')) {
            Schema::create('invoice_items', function (Blueprint $table): void {
                $table->id();

                if (Schema::hasTable('invoices')) {
                    $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('invoice_id')->index();
                }

                if (Schema::hasTable('fee_structures')) {
                    $table->foreignId('fee_structure_id')->nullable()->constrained('fee_structures')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('fee_structure_id')->nullable()->index();
                }

                $table->string('description');
                $table->integer('quantity')->default(1);
                $table->decimal('unit_price', 10, 2);
                $table->decimal('subtotal', 10, 2);
                $table->timestamps();
            });
        }

        // ការប្រឡង
        if (!Schema::hasTable('exams')) {
            Schema::create('exams', function (Blueprint $table): void {
                $table->id();

                if (Schema::hasTable('academic_years')) {
                    $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('academic_year_id')->index();
                }

                $table->string('name');
                $table->string('semester', 30)->nullable()->index();
                $table->date('exam_date')->nullable()->index();
                $table->timestamps();
            });
        }

        // លទ្ធផលប្រឡង
        if (!Schema::hasTable('exam_results')) {
            Schema::create('exam_results', function (Blueprint $table): void {
                $table->id();

                if (Schema::hasTable('exams')) {
                    $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('exam_id')->index();
                }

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

                $table->decimal('score', 5, 2);
                $table->string('grade', 5)->nullable();
                $table->text('remarks')->nullable();
                $table->timestamps();

                $table->unique(['exam_id', 'student_id', 'subject_id'], 'unique_exam_student_subject');
            });
        }
    }

    public function down(): void
    {
        foreach (['exam_results', 'exams', 'invoice_items', 'fee_structures'] as $tableName) {
            if (Schema::hasTable($tableName)) {
                Schema::dropIfExists($tableName);
            }
        }
    }
};