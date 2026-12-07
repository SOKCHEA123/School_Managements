<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

class StudentTransfer extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'transfer_type',
        'transfer_date',
        'previous_school',
        'new_school',
        'reason',
    ];

    protected function casts(): array
    {
        return [
            'transfer_date' => 'date',
        ];
    }

    public function scopeOfType(Builder $query, string $type): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'transfer_type')) {
            return $query->where('transfer_type', $type);
        }

        return $query;
    }

    // ទំនាក់ទំនង៖ ការផ្ទេរមួយជាកម្មសិទ្ធិរបស់សិស្សម្នាក់
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}