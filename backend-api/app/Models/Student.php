<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Student extends Model
{
    protected $fillable = [
        'user_id',
        'student_code',
        'photo',
        'order_number',           // ល.រ
        'full_name_km',           // គោត្តនាម និងនាម
        'full_name_en',
        'name',
        'gender',                 // ភេទ (ស / ប)
        'dob',                    // ថ្ងៃខែឆ្នាំកំណើត
        'father_name',            // ឈ្មោះឪពុក
        'father_occupation',      // មុខរបរឪពុក
        'mother_name',            // ឈ្មោះម្តាយ
        'mother_occupation',      // មុខរបរម្តាយ
        'current_address',        // ទីកន្លែងបច្ចុប្បន្ន
        'lower_secondary_type',   // ប្រភេទមធ្យមសិក្សាបឋមភូមិ
        'room_number',            // លេខបន្ទប់
        'desk_number',            // លេខតុ
        'remarks',                // ផ្សេងៗ (ឧទាហរណ៍៖ ផ្ទេរចូល)
        'classroom_id',
        'stream',
        'parent_phone',
        'status',
    ];

    protected $casts = [
        'dob' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function grades(): HasMany
    {
        return $this->hasMany(Grade::class);
    }
}
