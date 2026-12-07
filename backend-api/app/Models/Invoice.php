<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Schema;

class Invoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'academic_year_id',
        'invoice_number',
        'total_amount',
        'due_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'total_amount' => 'float',
            'due_date'     => 'date',
        ];
    }

    public function scopeUnpaid(Builder $query): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'status')) {
            return $query->whereIn('status', ['unpaid', 'pending', 'partial']);
        }

        return $query;
    }

    public function scopeOverdue(Builder $query): Builder
    {
        $table = $this->getTable();
        if (!Schema::hasTable($table)) {
            return $query;
        }

        $cols = Schema::getColumnListing($table);
        if (in_array('due_date', $cols, true)) {
            $query->whereDate('due_date', '<', now()->toDateString());
        }
        if (in_array('status', $cols, true)) {
            $query->whereNotIn('status', ['paid', 'cancelled']);
        }

        return $query;
    }

    // ទំនាក់ទំនង៖ វិក្កយបត្រមួយជាកម្មសិទ្ធិរបស់សិស្សម្នាក់
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    // ទំនាក់ទំនង៖ វិក្កយបត្រមួយស្ថិតក្នុងឆ្នាំសិក្សាមួយ
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    // ទំនាក់ទំនង៖ វិក្កយបត្រមួយមានការបង់ប្រាក់ច្រើន
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}