<?php

namespace App\Http\Controllers\Api\Admin\Services;

use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class BookController extends Controller
{
    /**
     * ១. បង្ហាញបញ្ជីសៀវភៅ (គាំទ្រ search, category filter, available_only, និង pagination)
     */
    public function index(Request $request): JsonResponse
    {
        if (!Schema::hasTable('books')) {
            return response()->json([
                'success' => true,
                'data'    => [],
            ]);
        }

        $cols = Schema::getColumnListing('books');
        $query = Book::query();

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search, $cols) {
                foreach (['title', 'author', 'isbn'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->orWhere($col, 'like', "%{$search}%");
                    }
                }
            });
        }

        if ($request->filled('category') && in_array('category', $cols, true)) {
            $query->where('category', $request->input('category'));
        }

        if ($request->boolean('available_only') && in_array('available_quantity', $cols, true)) {
            $query->where('available_quantity', '>', 0);
        }

        $perPage = max(1, min((int) $request->input('per_page', 15), 100));

        if (in_array('created_at', $cols, true)) {
            $query->orderByDesc('created_at');
        } elseif (in_array('id', $cols, true)) {
            $query->orderByDesc('id');
        }

        $books = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $books,
        ]);
    }

    /**
     * ២. បង្កើតសៀវភៅថ្មី
     */
    public function store(Request $request): JsonResponse
    {
        $cols = Schema::hasTable('books') ? Schema::getColumnListing('books') : [];

        $isbnRule = 'nullable|string|max:100';
        if (in_array('isbn', $cols, true)) {
            $isbnRule .= '|unique:books,isbn';
        }

        $validated = $request->validate([
            'title'    => 'required|string|max:255',
            'author'   => 'nullable|string|max:255',
            'isbn'     => $isbnRule,
            'category' => 'nullable|string|max:100',
            'quantity' => 'required|integer|min:0',
        ]);

        if (in_array('available_quantity', $cols, true)) {
            $validated['available_quantity'] = (int) $validated['quantity'];
        }

        $payload = !empty($cols)
            ? array_intersect_key($validated, array_flip($cols))
            : $validated;

        $book = Book::create($payload);

        return response()->json([
            'success' => true,
            'message' => 'បន្ថែមសៀវភៅជោគជ័យ',
            'data'    => $book,
        ], 201);
    }

    /**
     * ៣. បង្ហាញព័ត៌មានសៀវភៅមួយ
     */
    public function show(int|string $id): JsonResponse
    {
        $book = Book::findOrFail($id);

        return response()->json([
            'success' => true,
            'data'    => $book,
        ]);
    }

    /**
     * ៤. កែប្រែព័ត៌មានសៀវភៅ និងកែតម្រូវ available_quantity ដោយសុវត្ថិភាព
     */
    public function update(Request $request, int|string $id): JsonResponse
    {
        $book = Book::findOrFail($id);
        $cols = Schema::hasTable('books') ? Schema::getColumnListing('books') : [];

        $isbnRule = ['nullable', 'string', 'max:100'];
        if (in_array('isbn', $cols, true)) {
            $isbnRule[] = Rule::unique('books', 'isbn')->ignore($book->id);
        }

        $validated = $request->validate([
            'title'    => 'sometimes|required|string|max:255',
            'author'   => 'nullable|string|max:255',
            'isbn'     => $isbnRule,
            'category' => 'nullable|string|max:100',
            'quantity' => 'sometimes|required|integer|min:0',
        ]);

        if (
            array_key_exists('quantity', $validated)
            && in_array('quantity', $cols, true)
            && in_array('available_quantity', $cols, true)
        ) {
            $diff = (int) $validated['quantity'] - (int) $book->quantity;
            $newAvailable = (int) $book->available_quantity + $diff;

            if ($newAvailable < 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'ចំនួនសៀវភៅសរុបមិនអាចតិចជាងចំនួនដែលកំពុងខ្ចីបានទេ',
                ], 422);
            }

            $validated['available_quantity'] = $newAvailable;
        }

        $payload = !empty($cols)
            ? array_intersect_key($validated, array_flip($cols))
            : $validated;

        $updatedBook = DB::transaction(function () use ($book, $payload) {
            $book->update($payload);

            return $book->fresh();
        });

        return response()->json([
            'success' => true,
            'message' => 'កែប្រែជោគជ័យ',
            'data'    => $updatedBook,
        ]);
    }

    /**
     * ៥. លុបសៀវភៅ (ការពារករណីមានសៀវភៅកំពុងខ្ចី)
     */
    public function destroy(int|string $id): JsonResponse
    {
        $book = Book::findOrFail($id);

        if (method_exists($book, 'loans')) {
            $activeLoansCount = $book->loans()
                ->whereIn('status', ['borrowed', 'overdue'])
                ->count();

            if ($activeLoansCount > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'មិនអាចលុបសៀវភៅនេះបានទេ ព្រោះកំពុងមានការខ្ចីមិនទាន់សង',
                ], 422);
            }
        }

        DB::transaction(function () use ($book) {
            $book->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'លុបសៀវភៅជោគជ័យ',
        ]);
    }
}