<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Enrollment extends Model
{
    protected $table = 'enrollments';

    protected $fillable = [
        'user_id',
        'student_id',
        'classroom_id',
        'student_code',
        'student_name',
        'student_name_en',
        'name',
        'email',
        'gender',
        'dob',
        'father_name',
        'mother_name',
        'parent_name',
        'parent_phone',
        'address',
        'current_address',
        'previous_school',
        'lower_secondary_type',
        'grade_level',
        'stream',
        'academic_year',
        'enrollment_date',
        'status',
        'remark',
    ];

    protected function casts(): array
    {
        return [
            'dob'             => 'date',
            'enrollment_date' => 'date',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}