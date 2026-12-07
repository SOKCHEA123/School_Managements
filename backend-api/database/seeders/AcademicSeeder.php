<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class AcademicSeeder extends Seeder
{
    public function run(): void
    {
        // ទុកឱ្យទទេ — រង់ចាំ Admin ឬអ្នកមានសិទ្ធិបង្កើតតាមប្រព័ន្ធផ្ទាល់
        $this->command->info('ℹ️ AcademicSeeder skipped (waiting for Admin to create data).');
    }
}