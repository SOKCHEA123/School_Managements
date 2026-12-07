<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // វិក្កយបត្រ
        if (!Schema::hasTable('invoices')) {
            Schema::create('invoices', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('students')) {
                    $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('student_id')->index();
                }

                if (Schema::hasTable('academic_years')) {
                    $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('academic_year_id')->index();
                }

                $table->string('invoice_number')->unique();
                $table->decimal('total_amount', 10, 2);
                $table->date('due_date')->index();
                $table->enum('status', ['unpaid', 'paid', 'partial'])->default('unpaid')->index();
                $table->timestamps();
            });
        }

        // ការបង់ប្រាក់
        if (!Schema::hasTable('payments')) {
            Schema::create('payments', function (Blueprint $table) {
                $table->id();

                if (Schema::hasTable('invoices')) {
                    $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('invoice_id')->index();
                }

                $table->decimal('amount_paid', 10, 2);
                $table->date('payment_date')->index();
                $table->string('payment_method', 100)->nullable();
                $table->string('reference_number', 150)->nullable()->index();
                $table->timestamps();
            });
        }

        // ចំណាយ
        if (!Schema::hasTable('expenses')) {
            Schema::create('expenses', function (Blueprint $table) {
                $table->id();
                $table->string('title');
                $table->decimal('amount', 10, 2);
                $table->date('expense_date')->index();
                $table->string('category', 100)->nullable()->index();
                $table->text('description')->nullable();
                $table->timestamps();
            });
        }

        // ចំណូល
        if (!Schema::hasTable('incomes')) {
            Schema::create('incomes', function (Blueprint $table) {
                $table->id();
                $table->string('title');
                $table->decimal('amount', 10, 2);
                $table->date('income_date')->index();
                $table->string('category', 100)->nullable()->index();
                $table->text('description')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('incomes')) {
            Schema::dropIfExists('incomes');
        }

        if (Schema::hasTable('expenses')) {
            Schema::dropIfExists('expenses');
        }

        if (Schema::hasTable('payments')) {
            Schema::dropIfExists('payments');
        }

        if (Schema::hasTable('invoices')) {
            Schema::dropIfExists('invoices');
        }
    }
};