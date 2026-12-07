<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

class BookBorrowing extends Model
{
    use HasFactory;

    protected $fillable = [
        'book_id',
        'student_id',
        'borrow_date',
        'due_date',
        'return_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'borrow_date' => 'date',
            'due_date'    => 'date',
            'return_date' => 'date',
        ];
    }

    public function scopeBorrowed(Builder $query): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'status')) {
            return $query->where('status', 'borrowed');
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
        if (in_array('return_date', $cols, true)) {
            $query->whereNull('return_date');
        } elseif (in_array('status', $cols, true)) {
            $query->where('status', '!=', 'returned');
        }

        return $query;
    }

    // ទំនាក់ទំនង៖ ការខ្ចីមួយជាកម្មសិទ្ធិរបស់សៀវភៅមួយ
    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    // ទំនាក់ទំនង៖ ការខ្ចីមួយជាកម្មសិទ្ធិរបស់សិស្សម្នាក់
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}