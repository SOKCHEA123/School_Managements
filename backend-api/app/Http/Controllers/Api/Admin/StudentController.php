<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class StudentController extends Controller
{
    protected function storeStudentPhoto(Request $request): ?string
    {
        if (!$request->hasFile('photo')) {
            return null;
        }

        $directory = public_path('images/students');
        File::ensureDirectoryExists($directory);
        $file = $request->file('photo');
        $filename = Str::uuid() . '.' . ($file->guessExtension() ?: 'jpg');
        $file->move($directory, $filename);

        return '/images/students/' . $filename;
    }

    protected function deleteStudentPhoto(?string $photo): void
    {
        if ($photo && str_starts_with($photo, '/images/students/')) {
            File::delete(public_path(ltrim($photo, '/')));
        }
    }

    /**
     * Ensure all necessary columns exist on the students table in PostgreSQL.
     */
    protected function ensureStudentColumnsExist(): void
    {
        try {
            if (!Schema::hasTable('students')) {
                Schema::create('students', function (Blueprint $table) {
                    $table->id();
                    $table->foreignId('user_id')->nullable();
                    $table->string('student_code')->nullable()->unique();
                    $table->string('photo')->nullable();
                    $table->string('full_name_km')->nullable();
                    $table->string('full_name_en')->nullable();
                    $table->string('gender')->default('male');
                    $table->date('dob')->nullable();
                    $table->foreignId('classroom_id')->nullable();
                    $table->string('stream')->default('science');
                    $table->string('parent_phone')->nullable();
                    $table->string('status')->default('active');
                    $table->timestamps();
                });
            } else {
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS user_id BIGINT NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS student_code VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS photo VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS order_number INT NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS full_name_km VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS full_name_en VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS name VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS gender VARCHAR(50) DEFAULT 'male'");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS dob DATE NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS father_name VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS father_occupation VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS mother_name VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS mother_occupation VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS current_address VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS lower_secondary_type VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS room_number VARCHAR(100) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS desk_number VARCHAR(100) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS remarks TEXT NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS classroom_id BIGINT NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS stream VARCHAR(50) DEFAULT 'science'");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS parent_phone VARCHAR(50) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE students ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active'");
            }

            // Seed official 12A students if none exist in 12A
            $this->seedClass12AStudentsIfMissing();

            // Ensure users table columns exist for student login & portal
            if (Schema::hasTable('users')) {
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE users ADD COLUMN IF NOT EXISTS user_type VARCHAR(50) DEFAULT 'admin'");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE users ADD COLUMN IF NOT EXISTS student_id VARCHAR(255) NULL");
                \Illuminate\Support\Facades\DB::statement("ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(255) NULL");
            }
        } catch (\Throwable $e) {
            // Safe fallback if column cannot be added
        }
    }

    /**
     * Auto-seed the official 23 students from Hun Sen Snoul High School Grade 12A list if none exist.
     */
    protected function seedClass12AStudentsIfMissing(): void
    {
        try {
            $class12A = \App\Models\Classroom::where('name', '12A')->first();
            if (!$class12A) {
                $class12A = \App\Models\Classroom::create([
                    'name' => '12A',
                    'grade_level' => 12,
                    'stream' => 'science',
                    'room_number' => '101'
                ]);
            }

            $countIn12A = Student::where('classroom_id', $class12A->id)->count();
            if ($countIn12A >= 20) {
                return;
            }

            $officialStudents = [
                ['order_number' => 1,  'code' => 'STU12A01', 'km' => 'ព្រាប លីហួត',   'en' => 'Preap Lyhuot',   'gender' => 'female', 'dob' => '2006-11-22', 'father' => 'ព្រិន ព្រាល',   'f_job' => 'កសិករ', 'mother' => 'រី ណែត',       'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '1'],
                ['order_number' => 2,  'code' => 'STU12A02', 'km' => 'ឌុច រ៉េ',       'en' => 'Duch Re',       'gender' => 'male',   'dob' => '2006-03-05', 'father' => 'យឺត ឌុច',     'f_job' => 'កសិករ', 'mother' => 'ជុច រ៉េត',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'វិ.ហស.ស្នួល', 'room' => '1', 'desk' => '2'],
                ['order_number' => 3,  'code' => 'STU12A03', 'km' => 'ខៀន សុធារ៉ា',   'en' => 'Khien Sotheara', 'gender' => 'female', 'dob' => '2006-02-02', 'father' => 'ហុង សុខឃៀង',   'f_job' => 'កសិករ', 'mother' => 'ពេជ ស្រីពៅ',   'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '3'],
                ['order_number' => 4,  'code' => 'STU12A04', 'km' => 'ឌៀប រដ្ឋា',     'en' => 'Diep Ratha',     'gender' => 'male',   'dob' => '2005-11-29', 'father' => 'ចាន់ រដ្ឋា',   'f_job' => 'កសិករ', 'mother' => 'ចែម សុខជា',     'm_job' => 'មេផ្ទះ', 'address' => 'ស្នួល', 'lower' => 'អនុ.ចំការតែ', 'room' => '1', 'desk' => '4'],
                ['order_number' => 5,  'code' => 'STU12A05', 'km' => 'គង់ ចាន់ដារ៉ា', 'en' => 'Kong Chandara', 'gender' => 'female', 'dob' => '2004-04-11', 'father' => 'ឈិត ប៊ុនរ៉ា',   'f_job' => 'ស្លាប់', 'mother' => 'ឌុយ សុខលៀង',   'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '5'],
                ['order_number' => 6,  'code' => 'STU12A06', 'km' => 'គង់ ណាវី',     'en' => 'Kong Navy',     'gender' => 'female', 'dob' => '2005-02-26', 'father' => 'ប៊ុន គង់',     'f_job' => 'កសិករ', 'mother' => 'គង់ ណែតដារ៉ា', 'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '6'],
                ['order_number' => 7,  'code' => 'STU12A07', 'km' => 'កាត់ លក្ខិណា', 'en' => 'Kat Leakhena',  'gender' => 'female', 'dob' => '2006-12-22', 'father' => 'យ៉េត កាត់',   'f_job' => 'កសិករ', 'mother' => 'ផាន់ ប៊ុន',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '7'],
                ['order_number' => 8,  'code' => 'STU12A08', 'km' => 'គម ចិន្តា',     'en' => 'Kom Chenda',     'gender' => 'female', 'dob' => '2006-01-23', 'father' => 'គម ប៊ុនណា',   'f_job' => 'កសិករ', 'mother' => 'ណា ជូដា',       'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '8'],
                ['order_number' => 9,  'code' => 'STU12A09', 'km' => 'គឹម ហេងហួរ',   'en' => 'Kim Henghour',   'gender' => 'male',   'dob' => '2006-12-19', 'father' => 'សេង ចេងហួរ', 'f_job' => 'កសិករ', 'mother' => 'យឹម ចាន់ធូ',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'វិ.ហស.ស្នួល', 'room' => '1', 'desk' => '9'],
                ['order_number' => 10, 'code' => 'STU12A10', 'km' => 'គឹម វណ្ណី',     'en' => 'Kim Vanny',     'gender' => 'male',   'dob' => '2007-11-12', 'father' => 'គឹម វណ្ណា',   'f_job' => 'កសិករ', 'mother' => 'គឹម ស្រីលក្ខ', 'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'វិ.ហស.ស្នួល', 'room' => '1', 'desk' => '10'],
                ['order_number' => 11, 'code' => 'STU12A11', 'km' => 'គៀន ស្រីណែត', 'en' => 'Kien Sreynet',  'gender' => 'female', 'dob' => '2007-07-06', 'father' => 'ស៊ន សុផល',   'f_job' => 'កសិករ', 'mother' => 'យន់ សុខណា',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '11'],
                ['order_number' => 12, 'code' => 'STU12A12', 'km' => 'គៀន ណាការ៉ាត់', 'en' => 'Kien Nakarat', 'gender' => 'male',   'dob' => '2006-10-09', 'father' => 'នួន ស្រ៊ុន',   'f_job' => 'កសិករ', 'mother' => 'ឡុង ហួន',       'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '12'],
                ['order_number' => 13, 'code' => 'STU12A13', 'km' => 'ឈៀន យួត',     'en' => 'Chhien Yuot',    'gender' => 'female', 'dob' => '2004-11-16', 'father' => 'ស៊ុន ឈៀន',   'f_job' => 'កសិករ', 'mother' => 'គ្រឹម នី',       'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '13'],
                ['order_number' => 14, 'code' => 'STU12A14', 'km' => 'ចក់ ណារ៉ាត',   'en' => 'Chak Nareth',   'gender' => 'female', 'dob' => '2007-03-22', 'father' => 'ផាន ចក់',     'f_job' => 'កសិករ', 'mother' => 'ង៉ែត សំអុល',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '14'],
                ['order_number' => 15, 'code' => 'STU12A15', 'km' => 'ចន បញ្ញា',     'en' => 'Chorn Panha',   'gender' => 'male',   'dob' => '2005-09-04', 'father' => 'ឈន រតនៈ',   'f_job' => 'កសិករ', 'mother' => 'សរ រេ',         'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '15'],
                ['order_number' => 16, 'code' => 'STU12A16', 'km' => 'ជិត ស្រីរ័ត្ន',   'en' => 'Chhit Sreyroath', 'gender' => 'female', 'dob' => '2005-12-07', 'father' => 'វ៉ាន់ ជិត',     'f_job' => 'កសិករ', 'mother' => 'ជៀន ស្រីនី',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '16'],
                ['order_number' => 17, 'code' => 'STU12A17', 'km' => 'ជុំ ស្រីរ័ត្ន',   'en' => 'Chum Sreyroath', 'gender' => 'female', 'dob' => '2006-04-22', 'father' => 'ឡុង ចិន្តា',   'f_job' => 'អាជីវករ', 'mother' => 'អឿន ចន្ធី',     'm_job' => 'មេផ្ទះ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '17'],
                ['order_number' => 18, 'code' => 'STU12A18', 'km' => 'ជឿន ពិសិដ្ឋ',   'en' => 'Choeun Piseth', 'gender' => 'male',   'dob' => '2007-06-24', 'father' => 'ជា ជឿន',     'f_job' => 'កសិករ', 'mother' => 'ហឿន គឹមនី',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '18'],
                ['order_number' => 19, 'code' => 'STU12A19', 'km' => 'ជៀម ស៊ីង',     'en' => 'Chiem Sing',    'gender' => 'female', 'dob' => '2005-01-10', 'father' => 'ជៀម គឹម',     'f_job' => 'កសិករ', 'mother' => 'ហេង ស្រីពៅ',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '19'],
                ['order_number' => 20, 'code' => 'STU12A20', 'km' => 'ចៅ វីរ៉ា',       'en' => 'Chao Vira',     'gender' => 'female', 'dob' => '2007-07-03', 'father' => 'ចៅ វ៉ាន់នី',   'f_job' => 'កសិករ', 'mother' => 'នាង វ៉ា',         'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '20'],
                ['order_number' => 21, 'code' => 'STU12A21', 'km' => 'ព្រឹក ណាវី',     'en' => 'Preuk Navy',    'gender' => 'female', 'dob' => '2006-08-10', 'father' => 'រ៉ែម ចាន់ធី',   'f_job' => 'កសិករ', 'mother' => 'ខៀវ មុន្នី',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '21'],
                ['order_number' => 22, 'code' => 'STU12A22', 'km' => 'ណែត រ៉ាដេត',   'en' => 'Net Radet',     'gender' => 'female', 'dob' => '2006-05-20', 'father' => 'ម៉ុច ចំរើន',   'f_job' => 'កសិករ', 'mother' => 'ជុច មុន្នី',     'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '22'],
                ['order_number' => 23, 'code' => 'STU12A23', 'km' => 'ដានី វ៉ាន់ដូត', 'en' => 'Dany Vandot',   'gender' => 'female', 'dob' => '2005-12-11', 'father' => 'តុល ចាន់ថន',   'f_job' => 'កសិករ', 'mother' => 'មិន ប៊ុនធឿន',   'm_job' => 'កសិករ', 'address' => 'ស្នួល', 'lower' => 'អនុ.វត្តថ្មី',  'room' => '1', 'desk' => '23'],
            ];

            foreach ($officialStudents as $s) {
                if (Student::where('student_code', $s['code'])->exists()) {
                    continue;
                }
                Student::create([
                    'student_code'         => $s['code'],
                    'order_number'         => $s['order_number'],
                    'full_name_km'         => $s['km'],
                    'full_name_en'         => $s['en'],
                    'gender'               => $s['gender'],
                    'dob'                  => $s['dob'],
                    'father_name'          => $s['father'],
                    'father_occupation'    => $s['f_job'],
                    'mother_name'          => $s['mother'],
                    'mother_occupation'    => $s['m_job'],
                    'current_address'      => $s['address'],
                    'lower_secondary_type' => $s['lower'],
                    'room_number'          => $s['room'],
                    'desk_number'          => $s['desk'],
                    'classroom_id'         => $class12A->id,
                    'stream'               => 'science',
                    'status'               => 'active',
                ]);
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Could not auto-seed 12A students: ' . $e->getMessage());
        }
    }

    /**
     * Display a listing of students with optional search, classroom, grade, gender and stream filters.
     */
    public function index(Request $request): JsonResponse
    {
        $this->ensureStudentColumnsExist();

        $cols = Schema::getColumnListing('students');
        $query = Student::query();

        if (in_array('classroom_id', $cols)) {
            $query->with(['classroom', 'user']);
        } else {
            $query->with('user');
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search, $cols) {
                if (in_array('student_code', $cols)) {
                    $q->orWhere('student_code', 'like', "%{$search}%");
                }
                if (in_array('full_name_km', $cols)) {
                    $q->orWhere('full_name_km', 'like', "%{$search}%");
                }
                if (in_array('full_name_en', $cols)) {
                    $q->orWhere('full_name_en', 'like', "%{$search}%");
                }
                if (in_array('name', $cols)) {
                    $q->orWhere('name', 'like', "%{$search}%");
                }
            });
        }

        if ($request->filled('classroom_id') && in_array('classroom_id', $cols)) {
            $query->where('classroom_id', $request->classroom_id);
        }

        if ($request->filled('gender') && in_array('gender', $cols)) {
            $gender = strtolower(trim((string) $request->input('gender')));
            if (in_array($gender, ['m', 'male'], true)) {
                $query->whereRaw("LOWER(gender) IN ('m', 'male')");
            } elseif (in_array($gender, ['f', 'female'], true)) {
                $query->whereRaw("LOWER(gender) IN ('f', 'female')");
            }
        }

        if ($request->filled('grade_level') && in_array('classroom_id', $cols)) {
            $gradeLevel = filter_var($request->input('grade_level'), FILTER_VALIDATE_INT);
            if ($gradeLevel !== false && $gradeLevel >= 7 && $gradeLevel <= 12) {
                $query->whereHas('classroom', fn ($classroomQuery) =>
                    $classroomQuery->where('grade_level', $gradeLevel)
                );
            }
        }

        if ($request->filled('stream') && in_array('stream', $cols)) {
            $stream = strtolower(trim((string) $request->input('stream')));
            $streamValues = match ($stream) {
                'social', 'social_science', 'social-science' => ['social', 'social_science', 'social-science'],
                'science' => ['science'],
                'general', 'diploma', 'none' => ['none'],
                default => [$stream],
            };
            $studentStreamColumn = \Illuminate\Support\Facades\DB::raw("LOWER(COALESCE(stream::text, 'none'))");
            $query->where(function ($streamQuery) use ($streamValues, $studentStreamColumn) {
                $streamQuery->whereIn($studentStreamColumn, $streamValues)
                    ->orWhere(function ($legacyQuery) use ($streamValues) {
                        $legacyQuery->whereIn(
                            \Illuminate\Support\Facades\DB::raw("LOWER(COALESCE(stream::text, 'none'))"),
                            ['none', '']
                        )->whereHas('classroom', fn ($classroomQuery) => $classroomQuery->whereIn(
                            \Illuminate\Support\Facades\DB::raw("LOWER(COALESCE(stream::text, 'none'))"),
                            $streamValues
                        ));
                    });
            });
        }

        if (in_array('order_number', $cols)) {
            $students = $query->orderByRaw('COALESCE(order_number, 999999) ASC, id ASC')->get();
        } else {
            $students = $query->orderBy('id', 'desc')->get();
        }

        return response()->json([
            'total' => $students->count(),
            'data'  => $students,
        ]);
    }

    /**
     * Store a newly created student.
     */
    public function store(Request $request): JsonResponse
    {
        $this->ensureStudentColumnsExist();

        $rules = [
            'order_number'         => 'nullable|integer',
            'full_name_km'         => 'required|string|max:255',
            'full_name_en'         => 'nullable|string|max:255',
            'gender'               => 'required|string',
            'dob'                  => 'nullable',
            'classroom_id'         => 'nullable',
            'stream'               => 'nullable|string',
            'parent_phone'         => 'nullable|string',
            'father_name'          => 'nullable|string|max:255',
            'father_occupation'    => 'nullable|string|max:255',
            'mother_name'          => 'nullable|string|max:255',
            'mother_occupation'    => 'nullable|string|max:255',
            'current_address'      => 'nullable|string|max:255',
            'lower_secondary_type' => 'nullable|string|max:255',
            'room_number'          => 'nullable|string|max:100',
            'desk_number'          => 'nullable|string|max:100',
            'remarks'              => 'nullable|string',
            'status'               => 'nullable|string',
            'email'        => 'nullable|string|max:255',
            'password'     => 'nullable|string|min:4',
            'photo'        => 'nullable|image|max:5120',
        ];

        // ត្រួតពិនិត្យ និងបង្កើត student_code ប្រសិនបើអត់ទាន់មាន
        $studentCode = $request->input('student_code');
        if (!$studentCode) {
            $studentCode = 'STU' . strtoupper(substr(uniqid(), -5));
        }

        $cols = Schema::getColumnListing('students');
        $validated = $request->validate($rules);
        $validated['student_code'] = $studentCode;
        if ($photo = $this->storeStudentPhoto($request)) {
            $validated['photo'] = $photo;
        }

        // Check uniqueness safely without DB exception
        if (in_array('student_code', $cols)) {
            try {
                if (Student::where('student_code', $studentCode)->exists()) {
                    return response()->json([
                        'message' => 'អត្តលេខសិស្សនេះមានរួចហើយ (Student code already exists)',
                        'errors' => ['student_code' => ['អត្តលេខសិស្សនេះមានរួចហើយ']]
                    ], 422);
                }
            } catch (\Throwable $e) {}
        }

        // កែសម្រួលភេទឱ្យត្រូវនឹងទម្រង់
        $rawGender = strtoupper($validated['gender'] ?? 'M');
        $validated['gender'] = in_array($rawGender, ['M', 'MALE', 'ប្រុស']) ? 'male' : 'female';

        // បង្កើត ឬភ្ជាប់ User account សម្រាប់សិស្ស Login (Portal Login)
        $email = $request->filled('email') 
            ? strtolower(trim($request->email)) 
            : strtolower($studentCode) . '@student.hunsensnoul.edu.kh';

        $password = $request->filled('password') 
            ? $request->password 
            : '12345678';

        $userCols = Schema::getColumnListing('users');
        $user = User::where('email', $email)->first();
        // កុំប្រើ User ដដែលប្រសិនបើ Email នោះត្រូវបានភ្ជាប់ជាមួយសិស្សផ្សេងរួចហើយ (ជៀសវាងជាន់គណនីគ្នា)
        if ($user && Student::where('user_id', $user->id)->exists()) {
            $email = strtolower($studentCode) . '@student.hunsensnoul.edu.kh';
            $user = User::where('email', $email)->first();
        }
        if ($user) {
            // បើមាន User នេះរួចហើយ ធ្វើបច្ចុប្បន្នភាព Password និង Student ID
            if ($request->filled('password')) {
                $user->password = Hash::make($password);
            }
            if (in_array('student_id', $userCols)) {
                $user->student_id = $studentCode;
            }
            if (in_array('username', $userCols) && empty($user->username)) {
                $user->username = $studentCode;
            }
            if (in_array('is_active', $userCols)) {
                $user->is_active = true;
            }
            $user->save();
        } else {
            $userData = [
                'name'      => $validated['full_name_km'] ?? $studentCode,
                'email'     => $email,
                'password'  => Hash::make($password),
            ];
            if (in_array('user_type', $userCols)) {
                $userData['user_type'] = 'student';
            }
            if (in_array('is_active', $userCols)) {
                $userData['is_active'] = true;
            }
            if (in_array('student_id', $userCols)) {
                $userData['student_id'] = $studentCode;
            }
            if (in_array('username', $userCols)) {
                $userData['username'] = $studentCode;
            }

            $user = User::create($userData);
        }

        if (method_exists($user, 'assignRole')) {
            try { $user->assignRole('student'); } catch (\Throwable $e) {}
        }

        $validated['user_id'] = $user->id;

        // Clean up empty strings for foreign keys and dates
        if (empty($validated['classroom_id'])) {
            $validated['classroom_id'] = null;
        } else {
            try {
                if (!\App\Models\Classroom::where('id', $validated['classroom_id'])->exists()) {
                    $firstClass = \App\Models\Classroom::first();
                    $validated['classroom_id'] = $firstClass ? $firstClass->id : null;
                }
            } catch (\Throwable $e) {
                $validated['classroom_id'] = null;
            }
        }
        if (empty($validated['dob'])) {
            $validated['dob'] = null;
        }

        // បញ្ចូលតែ Field ណាដែលមានពិតប្រាកដក្នុង Table students
        $insertData = array_intersect_key($validated, array_flip($cols));
        if (in_array('name', $cols) && !in_array('full_name_km', $cols)) {
            $insertData['name'] = $validated['full_name_km'];
        }

        $student = Student::create($insertData);

        try {
            if ($student->classroom_id) {
                $student->loadMissing('classroom');
            }
        } catch (\Throwable $e) {}

        return response()->json([
            'message' => 'បានបង្កើតទិន្នន័យសិស្សដោយជោគជ័យ',
            'data'    => $student,
        ], 201);
    }

    /**
     * Display the specified student.
     */
    public function show(string $id): JsonResponse
    {
        $this->ensureStudentColumnsExist();
        $student = Student::with(['classroom', 'grades.subject', 'attendances'])->findOrFail($id);

        return response()->json($student);
    }

    /**
     * Update the specified student.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $this->ensureStudentColumnsExist();
        $student = Student::findOrFail($id);
        $cols = Schema::getColumnListing('students');

        $rules = [
            'order_number'         => 'nullable|integer',
            'full_name_km'         => 'required|string|max:255',
            'full_name_en'         => 'nullable|string|max:255',
            'gender'               => 'required|string',
            'dob'                  => 'nullable',
            'classroom_id'         => 'nullable',
            'stream'               => 'nullable|string',
            'parent_phone'         => 'nullable|string',
            'father_name'          => 'nullable|string|max:255',
            'father_occupation'    => 'nullable|string|max:255',
            'mother_name'          => 'nullable|string|max:255',
            'mother_occupation'    => 'nullable|string|max:255',
            'current_address'      => 'nullable|string|max:255',
            'lower_secondary_type' => 'nullable|string|max:255',
            'room_number'          => 'nullable|string|max:100',
            'desk_number'          => 'nullable|string|max:100',
            'remarks'              => 'nullable|string',
            'status'               => 'nullable|string',
            'email'                => 'nullable|string|max:255',
            'password'             => 'nullable|string|min:4',
            'photo'                => 'nullable|image|max:5120',
        ];

        if (in_array('student_code', $cols)) {
            $rules['student_code'] = "required|string|unique:students,student_code,{$student->id}";
        }

        $validated = $request->validate($rules);

        if ($photo = $this->storeStudentPhoto($request)) {
            $this->deleteStudentPhoto($student->photo);
            $validated['photo'] = $photo;
        }

        $studentCode = $validated['student_code'] ?? $student->student_code;

        // Reuse the student's existing account, including legacy accounts not linked by user_id.
        $userCols = Schema::getColumnListing('users');
        $user = null;
        if ($student->user_id) {
            $candidate = User::find($student->user_id);
            if ($candidate && !Student::where('user_id', $candidate->id)->where('id', '!=', $student->id)->exists()) {
                $user = $candidate;
            }
        }

        if (!$user && in_array('student_id', $userCols)) {
            $accountQuery = User::query()->where('student_id', $studentCode);
            if (in_array('username', $userCols)) {
                $accountQuery->orWhere('username', $studentCode);
            }
            $candidate = $accountQuery->first();
            if ($candidate && !Student::where('user_id', $candidate->id)->where('id', '!=', $student->id)->exists()) {
                $user = $candidate;
            }
        }

        if (!$user && $request->filled('email')) {
            $candidate = User::where('email', strtolower(trim($request->email)))->first();
            if ($candidate) {
                $linkedToAnotherStudent = Student::where('user_id', $candidate->id)
                    ->where('id', '!=', $student->id)
                    ->exists();
                $candidateStudentCode = $candidate->student_id ?? $candidate->username ?? null;
                $belongsToAnotherStudent = $candidateStudentCode
                    && strcasecmp((string) $candidateStudentCode, (string) $studentCode) !== 0;
                $isNonStudentAccount = isset($candidate->user_type)
                    && $candidate->user_type
                    && $candidate->user_type !== 'student';

                if ($linkedToAnotherStudent || $belongsToAnotherStudent || $isNonStudentAccount) {
                    return response()->json([
                        'message' => 'This email is already used by another account.',
                        'errors' => ['email' => ['This email is already used by another account.']],
                    ], 422);
                }
                $user = $candidate;
            }
        }

        if ($user) {
            if ($request->filled('email')) {
                $newEmail = strtolower(trim($request->email));
                $emailTaken = User::where('email', $newEmail)->where('id', '!=', $user->id)->exists();
                if (!$emailTaken) {
                    $user->email = $newEmail;
                }
            }
            if ($request->filled('password')) {
                $user->password = Hash::make($request->password);
            }
            $user->name = $validated['full_name_km'];
            if (in_array('student_id', $userCols)) {
                $user->student_id = $studentCode;
            }
            if (in_array('is_active', $userCols)) {
                $user->is_active = true;
            }
            $user->save();
            $validated['user_id'] = $user->id;
        } else if ($request->filled('email')) {
            $email = strtolower(trim($request->email));
            if (User::where('email', $email)->exists()) {
                return response()->json([
                    'message' => 'This email is already used by another account.',
                    'errors' => ['email' => ['This email is already used by another account.']],
                ], 422);
            }
            $userData = [
                'name'      => $validated['full_name_km'],
                'email'     => $email,
                'password'  => Hash::make($request->filled('password') ? $request->password : '12345678'),
            ];
            if (in_array('user_type', $userCols)) {
                $userData['user_type'] = 'student';
            }
            if (in_array('is_active', $userCols)) {
                $userData['is_active'] = true;
            }
            if (in_array('student_id', $userCols)) {
                $userData['student_id'] = $studentCode;
            }
            if (in_array('username', $userCols)) {
                $userData['username'] = $studentCode;
            }
            $newUser = User::create($userData);
            if (method_exists($newUser, 'assignRole')) {
                try { $newUser->assignRole('student'); } catch (\Throwable $e) {}
            }
            $validated['user_id'] = $newUser->id;
        }

        $rawGender = strtoupper($validated['gender'] ?? 'M');
        $validated['gender'] = in_array($rawGender, ['M', 'MALE', 'ប្រុស']) ? 'male' : 'female';

        if (empty($validated['classroom_id'])) {
            $validated['classroom_id'] = null;
        } else {
            try {
                if (!\App\Models\Classroom::where('id', $validated['classroom_id'])->exists()) {
                    $firstClass = \App\Models\Classroom::first();
                    $validated['classroom_id'] = $firstClass ? $firstClass->id : null;
                }
            } catch (\Throwable $e) {
                $validated['classroom_id'] = null;
            }
        }
        if (empty($validated['dob'])) {
            $validated['dob'] = null;
        }

        $updateData = array_intersect_key($validated, array_flip($cols));
        if (in_array('name', $cols) && !in_array('full_name_km', $cols)) {
            $updateData['name'] = $validated['full_name_km'];
        }

        $student->update($updateData);

        return response()->json([
            'message' => 'បានកែប្រែទិន្នន័យសិស្សដោយជោគជ័យ',
            'data'    => $student->load(['classroom', 'user']),
        ]);
    }

    /**
     * Remove the specified student.
     */
    public function destroy(string $id): JsonResponse
    {
        $this->ensureStudentColumnsExist();
        $student = Student::findOrFail($id);
        $this->deleteStudentPhoto($student->photo);
        $student->delete();

        return response()->json([
            'message' => 'បានលុបទិន្នន័យសិស្សដោយជោគជ័យ',
        ]);
    }
}
