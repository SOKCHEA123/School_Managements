<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $this->addMissingColumns('users', [
            'is_active'  => static fn (Blueprint $table) => $table->boolean('is_active')->default(true)->index(),
            'user_type'  => static fn (Blueprint $table) => $table->string('user_type', 50)->default('admin')->index(),
            'student_id' => static fn (Blueprint $table) => $table->string('student_id')->nullable(),
            'username'   => static fn (Blueprint $table) => $table->string('username')->nullable(),
            'phone'      => static fn (Blueprint $table) => $table->string('phone', 20)->nullable(),
            'address'    => static fn (Blueprint $table) => $table->text('address')->nullable(),
            'position'   => static fn (Blueprint $table) => $table->string('position')->nullable(),
        ]);

        $this->addMissingColumns('students', [
            'photo'                => static fn (Blueprint $table) => $table->string('photo')->nullable(),
            'order_number'         => static fn (Blueprint $table) => $table->integer('order_number')->nullable(),
            'name'                 => static fn (Blueprint $table) => $table->string('name')->nullable(),
            'father_name'          => static fn (Blueprint $table) => $table->string('father_name')->nullable(),
            'father_occupation'    => static fn (Blueprint $table) => $table->string('father_occupation')->nullable(),
            'mother_name'          => static fn (Blueprint $table) => $table->string('mother_name')->nullable(),
            'mother_occupation'    => static fn (Blueprint $table) => $table->string('mother_occupation')->nullable(),
            'current_address'      => static fn (Blueprint $table) => $table->string('current_address')->nullable(),
            'lower_secondary_type' => static fn (Blueprint $table) => $table->string('lower_secondary_type')->nullable(),
            'room_number'          => static fn (Blueprint $table) => $table->string('room_number', 100)->nullable(),
            'desk_number'          => static fn (Blueprint $table) => $table->string('desk_number', 100)->nullable(),
            'remarks'              => static fn (Blueprint $table) => $table->text('remarks')->nullable(),
        ]);

        $this->addMissingColumns('teachers', [
            'name' => static fn (Blueprint $table) => $table->string('name')->nullable(),
        ]);

        $this->addMissingColumns('academic_years', [
            'year'       => static fn (Blueprint $table) => $table->string('year')->nullable()->default('2025-2026'),
            'start_date' => static fn (Blueprint $table) => $table->date('start_date')->nullable(),
            'end_date'   => static fn (Blueprint $table) => $table->date('end_date')->nullable(),
        ]);

        $this->addMissingColumns('classrooms', [
            'room_number' => static fn (Blueprint $table) => $table->string('room_number', 50)->nullable()->default('101'),
        ]);

        if (!Schema::hasTable('timetables')) {
            Schema::create('timetables', function (Blueprint $table): void {
                $table->id();

                if (Schema::hasTable('classrooms')) {
                    $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('classroom_id')->index();
                }

                if (Schema::hasTable('subjects')) {
                    $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('subject_id')->nullable()->index();
                }

                if (Schema::hasTable('teachers')) {
                    $table->foreignId('teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
                } else {
                    $table->unsignedBigInteger('teacher_id')->nullable()->index();
                }

                $table->enum('day_of_week', ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'])->index();
                $table->time('start_time');
                $table->time('end_time');
                $table->string('room_number')->nullable();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('enrollments')) {
            Schema::create('enrollments', function (Blueprint $table): void {
                $table->increments('id');
                $table->bigInteger('student_id')->nullable()->index();
                $table->bigInteger('classroom_id')->nullable()->index();
                $table->string('student_code')->nullable();
                $table->string('student_name')->nullable();
                $table->string('student_name_en')->nullable();
                $table->string('gender', 50)->nullable();
                $table->date('dob')->nullable();
                $table->string('parent_name')->nullable();
                $table->string('parent_phone', 50)->nullable();
                $table->string('address')->nullable();
                $table->string('previous_school')->nullable();
                $table->integer('grade_level')->nullable()->index();
                $table->string('stream', 50)->nullable();
                $table->string('academic_year', 50)->nullable();
                $table->date('enrollment_date')->nullable()->index();
                $table->string('status', 50)->default('pending')->index();
                $table->json('documents')->nullable();
                $table->text('remark')->nullable();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('parents')) {
            Schema::create('parents', function (Blueprint $table): void {
                $table->increments('id');
                $table->bigInteger('student_id')->nullable()->index();
                $table->string('name_km');
                $table->string('name_en')->nullable();
                $table->string('relationship', 50)->default('guardian');
                $table->string('phone', 50)->nullable();
                $table->string('occupation')->nullable();
                $table->string('address')->nullable();
                $table->string('status', 50)->default('active')->index();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('disciplines')) {
            Schema::create('disciplines', function (Blueprint $table): void {
                $table->increments('id');
                $table->bigInteger('student_id')->nullable()->index();
                $table->string('code', 50)->nullable();
                $table->string('student_name');
                $table->string('classroom', 50)->nullable();
                $table->string('class', 50)->nullable();
                $table->text('infraction');
                $table->string('severity', 50)->default('ស្រាល')->index();
                $table->date('date')->nullable()->index();
                $table->string('status', 50)->default('warned')->index();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        foreach (['disciplines', 'parents', 'enrollments', 'timetables'] as $tableName) {
            if (Schema::hasTable($tableName)) {
                Schema::dropIfExists($tableName);
            }
        }

        $this->dropColumns('classrooms', ['room_number']);
        $this->dropColumns('academic_years', ['year', 'start_date', 'end_date']);
        $this->dropColumns('teachers', ['name']);
        $this->dropColumns('students', [
            'photo',
            'order_number',
            'name',
            'father_name',
            'father_occupation',
            'mother_name',
            'mother_occupation',
            'current_address',
            'lower_secondary_type',
            'room_number',
            'desk_number',
            'remarks',
        ]);
        $this->dropColumns('users', [
            'is_active',
            'user_type',
            'student_id',
            'username',
            'phone',
            'address',
            'position',
        ]);
    }

    private function addMissingColumns(string $tableName, array $definitions): void
    {
        if (!Schema::hasTable($tableName)) {
            return;
        }

        $existingColumns = array_flip(Schema::getColumnListing($tableName));
        $missingDefinitions = array_diff_key($definitions, $existingColumns);

        if ($missingDefinitions === []) {
            return;
        }

        Schema::table($tableName, function (Blueprint $table) use ($missingDefinitions): void {
            foreach ($missingDefinitions as $definition) {
                $definition($table);
            }
        });
    }

    private function dropColumns(string $tableName, array $columns): void
    {
        if (!Schema::hasTable($tableName)) {
            return;
        }

        $existingColumns = array_flip(Schema::getColumnListing($tableName));
        $columnsToDrop = array_values(array_filter(
            $columns,
            static fn (string $column): bool => isset($existingColumns[$column])
        ));

        if ($columnsToDrop === []) {
            return;
        }

        Schema::table($tableName, function (Blueprint $table) use ($columnsToDrop): void {
            $table->dropColumn($columnsToDrop);
        });
    }
};