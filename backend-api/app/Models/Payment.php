<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_id',
        'amount_paid',
        'payment_date',
        'payment_method',
        'reference_number',
    ];

    protected function casts(): array
    {
        return [
            'amount_paid'  => 'float',
            'payment_date' => 'date',
        ];
    }

    public function scopeForMethod(Builder $query, string $method): Builder
    {
        $table = $this->getTable();
        if (Schema::hasTable($table) && Schema::hasColumn($table, 'payment_method')) {
            return $query->where('payment_method', $method);
        }

        return $query;
    }

    // ទំនាក់ទំនង៖ ការបង់ប្រាក់មួយជាកម្មសិទ្ធិរបស់វិក្កយបត្រមួយ
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}