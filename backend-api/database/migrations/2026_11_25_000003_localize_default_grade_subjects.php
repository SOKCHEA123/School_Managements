<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('subjects') || !Schema::hasColumn('subjects', 'name')) {
            return;
        }

        $names = [
            'KHM'  => ['Khmer Language', 'ភាសាខ្មែរ (Khmer)'],
            'MATH' => ['Mathematics', 'គណិតវិទ្យា (Math)'],
            'PHYS' => ['Physics', 'រូបវិទ្យា (Physics)'],
            'CHEM' => ['Chemistry', 'គីមីវិទ្យា (Chemistry)'],
            'BIO'  => ['Biology', 'ជីវវិទ្យា (Biology)'],
            'ENG'  => ['English', 'ភាសាអង់គ្លេស (English)'],
            'HIST' => ['History', 'ប្រវត្តិវិទ្យា (History)'],
        ];

        foreach ($names as $code => [$english, $localized]) {
            DB::table('subjects')
                ->where('code', $code)
                ->where('name', $english)
                ->update(['name' => $localized]);
        }
    }

    public function down(): void
    {
        // Preserve localized subject names on rollback.
    }
};