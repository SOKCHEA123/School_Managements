<?php

namespace App\Http\Controllers\Api\Admin\Services;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\LibraryLoan;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class LibraryLoanController extends Controller
{
    /**
     * បញ្ជីការខ្ចីសៀវភៅទាំងអស់
     */
    public function index(Request $request): JsonResponse
    {
        if (!Schema::hasTable('library_loans')) {
            return response()->json([
                'success' => true,
                'data'    => [],
            ]);
        }

        $cols = Schema::getColumnListing('library_loans');
        $query = LibraryLoan::query();

        $relations = [];
        if (in_array('book_id', $cols, true) && Schema::hasTable('books')) {
            $relations[] = 'book';
        }
        if (in_array('student_id', $cols, true) && Schema::hasTable('students')) {
            $relations[] = 'student';
        }
        if (!empty($relations)) {
            $query->with($relations);
        }

        if ($request->filled('status') && in_array('status', $cols, true)) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('student_id') && in_array('student_id', $cols, true)) {
            $query->where('student_id', $request->input('student_id'));
        }

        $perPage = max(1, min((int) $request->input('per_page', 15), 100));

        if (in_array('created_at', $cols, true)) {
            $query->orderByDesc('created_at');
        } elseif (in_array('id', $cols, true)) {
            $query->orderByDesc('id');
        }

        $loans = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $loans,
        ]);
    }

    /**
     * កត់ត្រាការខ្ចីសៀវភៅ និងកាត់ available_quantity
     */
    public function borrow(Request $request): JsonResponse
    {
        $bookRule = 'required' . (Schema::hasTable('books') ? '|exists:books,id' : '');
        $studentRule = 'required' . (Schema::hasTable('students') ? '|exists:students,id' : '');

        $validated = $request->validate([
            'book_id'     => $bookRule,
            'student_id'  => $studentRule,
            'borrowed_at' => 'nullable|date',
            'due_date'    => 'required|date|after_or_equal:borrowed_at',
            'notes'       => 'nullable|string|max:500',
        ]);

        if (!Schema::hasTable('library_loans') || !Schema::hasTable('books')) {
            return response()->json([
                'success' => false,
                'message' => 'មិនមានតារាង library_loans ឬ books',
            ], 500);
        }

        $loanCols = Schema::getColumnListing('library_loans');
        $bookCols = Schema::getColumnListing('books');

        return DB::transaction(function () use ($validated, $request, $loanCols, $bookCols) {
            $book = Book::lockForUpdate()->findOrFail($validated['book_id']);

            if (in_array('available_quantity', $bookCols, true) && (int) $book->available_quantity < 1) {
                return response()->json([
                    'success' => false,
                    'message' => 'សៀវភៅនេះអស់ពីស្តុកសម្រាប់ខ្ចីហើយ',
                ], 422);
            }

            $payload = array_intersect_key([
                'book_id'      => $book->id,
                'student_id'   => $validated['student_id'],
                'borrowed_at'  => $validated['borrowed_at'] ?? Carbon::today()->toDateString(),
                'due_date'     => $validated['due_date'],
                'status'       => 'borrowed',
                'notes'        => $validated['notes'] ?? null,
                'processed_by' => $request->user()?->id,
            ], array_flip($loanCols));

            $loan = LibraryLoan::create($payload);

            if (in_array('available_quantity', $bookCols, true)) {
                $book->decrement('available_quantity');
            }

            $relations = [];
            if (in_array('book_id', $loanCols, true) && Schema::hasTable('books')) {
                $relations[] = 'book';
            }
            if (in_array('student_id', $loanCols, true) && Schema::hasTable('students')) {
                $relations[] = 'student';
            }
            if (!empty($relations)) {
                $loan->load($relations);
            }

            return response()->json([
                'success' => true,
                'message' => 'កត់ត្រាការខ្ចីសៀវភៅជោគជ័យ',
                'data'    => $loan,
            ], 201);
        });
    }

    /**
     * កត់ត្រាការសងសៀវភៅ និងបង្កើន available_quantity
     */
    public function returnBook(Request $request): JsonResponse
    {
        $loanRule = 'required' . (Schema::hasTable('library_loans') ? '|exists:library_loans,id' : '');

        $validated = $request->validate([
            'loan_id'     => $loanRule,
            'returned_at' => 'nullable|date',
            'notes'       => 'nullable|string|max:500',
        ]);

        if (!Schema::hasTable('library_loans')) {
            return response()->json([
                'success' => false,
                'message' => 'មិនមានតារាង library_loans',
            ], 500);
        }

        $loanCols = Schema::getColumnListing('library_loans');
        $bookCols = Schema::hasTable('books') ? Schema::getColumnListing('books') : [];

        return DB::transaction(function () use ($validated, $loanCols, $bookCols) {
            $loan = LibraryLoan::lockForUpdate()->findOrFail($validated['loan_id']);

            if (in_array('status', $loanCols, true) && $loan->status === 'returned') {
                return response()->json([
                    'success' => false,
                    'message' => 'សៀវភៅនេះត្រូវបានសងរួចហើយ',
                ], 422);
            }

            $wasCountedAsAvailable = in_array('status', $loanCols, true)
                && in_array($loan->status, ['borrowed', 'overdue'], true);

            $updateData = array_intersect_key([
                'returned_at' => $validated['returned_at'] ?? Carbon::today()->toDateString(),
                'status'      => 'returned',
                'notes'       => array_key_exists('notes', $validated) ? $validated['notes'] : ($loan->notes ?? null),
            ], array_flip($loanCols));

            if (!empty($updateData)) {
                $loan->update($updateData);
            }

            if ($wasCountedAsAvailable && in_array('book_id', $loanCols, true) && Schema::hasTable('books') && in_array('available_quantity', $bookCols, true)) {
                $book = Book::lockForUpdate()->findOrFail($loan->book_id);
                $book->increment('available_quantity');
            }

            $relations = [];
            if (in_array('book_id', $loanCols, true) && Schema::hasTable('books')) {
                $relations[] = 'book';
            }
            if (in_array('student_id', $loanCols, true) && Schema::hasTable('students')) {
                $relations[] = 'student';
            }

            $freshLoan = !empty($relations) ? $loan->fresh($relations) : $loan->fresh();

            return response()->json([
                'success' => true,
                'message' => 'កត់ត្រាការសងសៀវភៅជោគជ័យ',
                'data'    => $freshLoan,
            ]);
        });
    }

    /**
     * បញ្ជីសៀវភៅហួសកំណត់សង
     */
    public function overdue(Request $request): JsonResponse
    {
        if (!Schema::hasTable('library_loans')) {
            return response()->json([
                'success' => true,
                'data'    => [],
            ]);
        }

        $cols = Schema::getColumnListing('library_loans');
        $today = Carbon::today()->toDateString();
        $query = LibraryLoan::query();

        $relations = [];
        if (in_array('book_id', $cols, true) && Schema::hasTable('books')) {
            $relations[] = 'book';
        }
        if (in_array('student_id', $cols, true) && Schema::hasTable('students')) {
            $relations[] = 'student';
        }
        if (!empty($relations)) {
            $query->with($relations);
        }

        if (in_array('status', $cols, true)) {
            $query->where('status', 'borrowed');
        }

        if (in_array('due_date', $cols, true)) {
            $query->whereDate('due_date', '<', $today)->orderBy('due_date', 'asc');
        } elseif (in_array('id', $cols, true)) {
            $query->orderByDesc('id');
        }

        $perPage = max(1, min((int) $request->input('per_page', 15), 100));
        $loans = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $loans,
        ]);
    }

    /**
     * កត់ត្រាសៀវភៅខូច ឬបាត់ (កាត់ quantity ចេញពីស្តុក និងកត់តម្លៃសងបើមាន)
     */
    public function reportIssue(Request $request): JsonResponse
    {
        $loanRule = 'nullable' . (Schema::hasTable('library_loans') ? '|exists:library_loans,id' : '');
        $bookRule = 'required_without:loan_id' . (Schema::hasTable('books') ? '|exists:books,id' : '');

        $validated = $request->validate([
            'loan_id'        => $loanRule,
            'book_id'        => $bookRule,
            'issue_type'     => 'required|in:damaged,lost',
            'penalty_amount' => 'nullable|numeric|min:0',
            'notes'          => 'nullable|string|max:500',
        ]);

        if (!Schema::hasTable('books')) {
            return response()->json([
                'success' => false,
                'message' => 'មិនមានតារាង books',
            ], 500);
        }

        $hasLoans = Schema::hasTable('library_loans');
        $loanCols = $hasLoans ? Schema::getColumnListing('library_loans') : [];
        $bookCols = Schema::getColumnListing('books');

        return DB::transaction(function () use ($validated, $hasLoans, $loanCols, $bookCols) {
            $loan = null;

            if (!empty($validated['loan_id']) && $hasLoans) {
                $loan = LibraryLoan::lockForUpdate()->findOrFail($validated['loan_id']);
                $book = Book::lockForUpdate()->findOrFail($loan->book_id);

                $loanUpdate = array_intersect_key([
                    'status'         => $validated['issue_type'],
                    'penalty_amount' => $validated['penalty_amount'] ?? 0,
                    'notes'          => array_key_exists('notes', $validated) ? $validated['notes'] : ($loan->notes ?? null),
                ], array_flip($loanCols));

                if (!empty($loanUpdate)) {
                    $loan->update($loanUpdate);
                }
            } else {
                $book = Book::lockForUpdate()->findOrFail($validated['book_id']);
            }

            $bookUpdate = [];
            $newQuantity = in_array('quantity', $bookCols, true)
                ? max(0, (int) $book->quantity - 1)
                : null;

            if ($newQuantity !== null) {
                $bookUpdate['quantity'] = $newQuantity;
            }

            if (in_array('available_quantity', $bookCols, true)) {
                $currentAvailable = (int) $book->available_quantity;
                $decrementedAvailable = empty($loan) ? max(0, $currentAvailable - 1) : $currentAvailable;
                $bookUpdate['available_quantity'] = $newQuantity !== null
                    ? min($newQuantity, $decrementedAvailable)
                    : $decrementedAvailable;
            }

            if (!empty($bookUpdate)) {
                $book->update($bookUpdate);
            }

            $loanRelations = [];
            if ($hasLoans && in_array('book_id', $loanCols, true) && Schema::hasTable('books')) {
                $loanRelations[] = 'book';
            }
            if ($hasLoans && in_array('student_id', $loanCols, true) && Schema::hasTable('students')) {
                $loanRelations[] = 'student';
            }

            return response()->json([
                'success' => true,
                'message' => $validated['issue_type'] === 'lost'
                    ? 'បានកត់ត្រាសៀវភៅបាត់ជោគជ័យ'
                    : 'បានកត់ត្រាសៀវភៅខូចជោគជ័យ',
                'data' => [
                    'book' => $book->fresh(),
                    'loan' => $loan ? (!empty($loanRelations) ? $loan->fresh($loanRelations) : $loan->fresh()) : null,
                ],
            ]);
        });
    }
}