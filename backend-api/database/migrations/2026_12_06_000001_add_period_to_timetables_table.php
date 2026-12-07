<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('timetables') && !Schema::hasColumn('timetables', 'period')) {
            Schema::table('timetables', function (Blueprint $table): void {
                $table->string('period', 50)->nullable()->after('end_time');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('timetables') && Schema::hasColumn('timetables', 'period')) {
            Schema::table('timetables', function (Blueprint $table): void {
                $table->dropColumn('period');
            });
        }
    }
};
