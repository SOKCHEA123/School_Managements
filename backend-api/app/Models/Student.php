<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Schema;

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

    protected function casts(): array
    {
        return [
            'dob' => 'date',
        ];
    }

    public function scopeForClassroom(Builder $query, int|string $classroomId): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'classroom_id')) {
            return $query->where('classroom_id', $classroomId);
        }

        return $query;
    }

    public function scopeActive(Builder $query): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'status')) {
            return $query->where('status', 'active');
        }

        return $query;
    }

    // ==========================================
    // ទំនាក់ទំនងដែលមានស្រាប់ (Existing Relationships)
    // ==========================================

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

    // ==========================================
    // បន្ថែមទំនាក់ទំនងថ្មីៗ (New Relationships)
    // ==========================================

    /**
     * ទំនាក់ទំនងទៅកាន់ វិក្កយបត្រ (Invoices)
     */
    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * ទំនាក់ទំនងទៅកាន់ លិខិតបញ្ជាក់ការសិក្សា (Certificates)
     */
    public function certificates(): HasMany
    {
        return $this->hasMany(Certificate::class);
    }

    /**
     * ទំនាក់ទំនងទៅកាន់ ការខ្ចីសៀវភៅ (Book Borrowings)
     */
    public function bookBorrowings(): HasMany
    {
        return $this->hasMany(BookBorrowing::class);
    }

    /**
     * ទំនាក់ទំនងទៅកាន់ ការផ្ទេរការសិក្សា (Student Transfers)
     */
    public function transfers(): HasMany
    {
        return $this->hasMany(StudentTransfer::class);
    }
}