<?php

namespace App\Http\Controllers\Api\Admin\Services;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class OperationsController extends Controller
{
    // ================================================================
    // 6. STUDENT SERVICES
    // ================================================================

    public function studentServices(Request $request): JsonResponse
    {
        $activeDisciplines = 0;
        if (Schema::hasTable('disciplines')) {
            $cols = Schema::getColumnListing('disciplines');
            $q = DB::table('disciplines');
            if (in_array('status', $cols, true)) {
                $q->whereIn('status', ['warned', 'active', 'pending']);
            }
            $activeDisciplines = (int) $q->count();
        }

        $certificatesIssued = 0;
        if (Schema::hasTable('certificates')) {
            $cols = Schema::getColumnListing('certificates');
            $q = DB::table('certificates');
            if (in_array('status', $cols, true)) {
                $q->whereIn('status', ['issued', 'approved']);
            }
            $certificatesIssued = (int) $q->count();
        }

        $transfersIn = 0;
        $transfersOut = 0;
        if (Schema::hasTable('student_transfers')) {
            $cols = Schema::getColumnListing('student_transfers');
            if (in_array('type', $cols, true)) {
                $transfersIn = (int) DB::table('student_transfers')->where('type', 'transfer_in')->count();
                $transfersOut = (int) DB::table('student_transfers')->where('type', 'transfer_out')->count();
            }
        }

        $totalStudents = Schema::hasTable('students') ? (int) DB::table('students')->count() : 0;

        return response()->json([
            'total_students'      => $totalStudents,
            'transfers_in'        => $transfersIn,
            'transfers_out'       => $transfersOut,
            'active_disciplines'  => $activeDisciplines,
            'certificates_issued' => $certificatesIssued,
        ]);
    }

    // ================================================================
    // 6. STUDENT SERVICES - DISCIPLINES
    // ================================================================

    public function disciplines(Request $request): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('disciplines');
        $query = DB::table('disciplines');

        if ($request->filled('search')) {
            $search = '%' . (string) $request->input('search') . '%';
            $query->where(function ($q) use ($search, $cols) {
                $first = true;
                foreach (['student_name', 'code', 'classroom', 'class', 'infraction'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}($col, 'like', $search);
                        $first = false;
                    }
                }
            });
        }

        if ($request->filled('status') && in_array('status', $cols, true)) {
            $query->where('status', $request->input('status'));
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $rows = $query->orderByDesc($orderCol)->get();

        return response()->json([
            'total' => $rows->count(),
            'data'  => $rows,
        ]);
    }

    public function storeDiscipline(Request $request): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['message' => 'មិនមានតារាង disciplines'], 500);
        }

        $cols = Schema::getColumnListing('disciplines');
        $studentName = $request->input('student_name') ?? $request->input('name');
        $classroom = $request->input('classroom') ?? $request->input('class');
        $infraction = $request->input('infraction');
        $severity = $request->input('severity', 'ស្រាល');
        $date = $request->input('date') ?? Carbon::today()->toDateString();
        $code = $request->input('code') ?? ('STU' . strtoupper(Str::random(5)));

        $now = now();
        $payload = array_intersect_key([
            'student_id'   => $request->input('student_id'),
            'student_name' => $studentName,
            'classroom'    => $classroom,
            'class'        => $classroom,
            'infraction'   => $infraction,
            'severity'     => $severity,
            'date'         => $date,
            'code'         => $code,
            'status'       => $request->input('status', 'warned'),
            'created_at'   => $now,
            'updated_at'   => $now,
        ], array_flip($cols));

        $id = DB::table('disciplines')->insertGetId($payload);
        $record = DB::table('disciplines')->where('id', $id)->first();

        return response()->json([
            'message' => 'បានកត់ត្រាវិន័យសិស្សជោគជ័យ',
            'data'    => $record,
        ], 201);
    }

    public function updateDiscipline(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
        }

        $exists = DB::table('disciplines')->where('id', $id)->exists();
        if (!$exists) {
            return response()->json(['message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
        }

        $cols = Schema::getColumnListing('disciplines');
        $candidate = [];
        foreach (['status', 'infraction', 'severity', 'student_name', 'date', 'code'] as $field) {
            if ($request->has($field)) {
                $candidate[$field] = $request->input($field);
            }
        }
        if ($request->has('classroom') || $request->has('class')) {
            $cls = $request->input('classroom') ?? $request->input('class');
            $candidate['classroom'] = $cls;
            $candidate['class'] = $cls;
        }
        $candidate['updated_at'] = now();

        $updateData = array_intersect_key($candidate, array_flip($cols));
        if (!empty($updateData)) {
            DB::table('disciplines')->where('id', $id)->update($updateData);
        }

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពកំណត់ត្រាវិន័យដោយជោគជ័យ',
            'data'    => DB::table('disciplines')->where('id', $id)->first(),
        ]);
    }

    public function destroyDiscipline(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
        }

        $deleted = DB::table('disciplines')->where('id', $id)->delete();
        if (!$deleted) {
            return response()->json(['message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
        }

        return response()->json(['message' => 'បានលុបកំណត់ត្រាវិន័យដោយជោគជ័យ']);
    }

    // ================================================================
    // 6. STUDENT SERVICES - TRANSFERS & PROMOTIONS
    // ================================================================

    public function transfers(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('student_transfers');
        $query = DB::table('student_transfers');

        if ($request->filled('type') && in_array('type', $cols, true)) {
            $query->where('type', $request->input('type'));
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $rows = $query->orderByDesc($orderCol)->get();

        return response()->json([
            'total' => $rows->count(),
            'data'  => $rows,
        ]);
    }

    public function storeTransfer(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['message' => 'មិនមានតារាង student_transfers'], 500);
        }

        $cols = Schema::getColumnListing('student_transfers');
        $name = $request->input('name') ?? $request->input('student_name');
        $class = $request->input('class') ?? $request->input('classroom');
        $now = now();

        $payload = array_intersect_key([
            'student_id'   => $request->input('student_id'),
            'code'         => $request->input('code'),
            'name'         => $name,
            'student_name' => $name,
            'type'         => $request->input('type', 'transfer_in'),
            'school'       => $request->input('school'),
            'class'        => $class,
            'classroom'    => $class,
            'date'         => $request->input('date') ?? Carbon::today()->toDateString(),
            'created_at'   => $now,
            'updated_at'   => $now,
        ], array_flip($cols));

        $id = DB::table('student_transfers')->insertGetId($payload);
        $record = DB::table('student_transfers')->where('id', $id)->first();

        return response()->json([
            'message' => 'បានកត់ត្រាការផ្ទេរការសិក្សាជោគជ័យ',
            'data'    => $record,
        ], 201);
    }

    public function updateTransfer(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['message' => 'រកមិនឃើញកំណត់ត្រាផ្ទេរ'], 404);
        }

        $validated = $request->validate([
            'type'   => 'sometimes|in:transfer_in,transfer_out',
            'school' => 'sometimes|string',
            'date'   => 'sometimes|date',
        ]);

        $cols = Schema::getColumnListing('student_transfers');
        $validated['updated_at'] = now();
        $updateData = array_intersect_key($validated, array_flip($cols));

        if (!empty($updateData)) {
            DB::table('student_transfers')->where('id', $id)->update($updateData);
        }

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពការផ្ទេរដោយជោគជ័យ',
            'data'    => DB::table('student_transfers')->where('id', $id)->first(),
        ]);
    }

    public function destroyTransfer(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['message' => 'រកមិនឃើញកំណត់ត្រាផ្ទេរ'], 404);
        }

        DB::table('student_transfers')->where('id', $id)->delete();

        return response()->json(['message' => 'បានលុបកំណត់ត្រាផ្ទេរដោយជោគជ័យ']);
    }

    public function promoteStudents(Request $request): JsonResponse
    {
        $studentIds = $request->input('student_ids', []);
        $toClassroomId = $request->input('to_classroom_id');
        $action = (string) $request->input('action', 'promote');

        if (!is_array($studentIds) || empty($studentIds)) {
            return response()->json([
                'success' => false,
                'message' => 'សូមជ្រើសរើសបញ្ជីសិស្ស (student_ids) ជាមុនសិន',
            ], 422);
        }

        if (!Schema::hasTable('students')) {
            return response()->json([
                'success' => false,
                'message' => 'មិនមានតារាង students',
            ], 500);
        }

        $cols = Schema::getColumnListing('students');
        $updateData = [];

        if ($action === 'graduate' || $toClassroomId === 'graduated') {
            if (in_array('status', $cols, true)) {
                $updateData['status'] = 'graduated';
            }
            $msg = 'បានបញ្ចប់ការសិក្សាសិស្សជោគជ័យ (សរុប ' . count($studentIds) . ' នាក់)';
        } elseif (!empty($toClassroomId)) {
            if (in_array('classroom_id', $cols, true)) {
                $updateData['classroom_id'] = (int) $toClassroomId;
            }
            if (in_array('status', $cols, true)) {
                $updateData['status'] = 'active';
            }
            $targetClass = Schema::hasTable('classrooms')
                ? DB::table('classrooms')->where('id', $toClassroomId)->value('name')
                : null;
            $msg = 'បានដំឡើងថ្នាក់សិស្សទៅកាន់ថ្នាក់ ' . ($targetClass ?? $toClassroomId) . ' ជោគជ័យ (សរុប ' . count($studentIds) . ' នាក់)';
        } else {
            return response()->json([
                'success' => false,
                'message' => 'សូមបញ្ជាក់ថ្នាក់គោលដៅ (to_classroom_id) ឬ action=graduate',
            ], 422);
        }

        if (in_array('updated_at', $cols, true)) {
            $updateData['updated_at'] = now();
        }

        $updatedCount = 0;
        if (!empty($updateData)) {
            $updatedCount = DB::table('students')->whereIn('id', $studentIds)->update($updateData);
        }

        return response()->json([
            'success'        => true,
            'message'        => $msg,
            'promoted_count' => $updatedCount,
        ]);
    }

    // ================================================================
    // 6. STUDENT SERVICES - CERTIFICATES & DOCUMENTS
    // ================================================================

    public function certificates(Request $request): JsonResponse
    {
        if (!Schema::hasTable('certificates')) {
            return response()->json(['total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('certificates');
        $query = DB::table('certificates');

        if ($request->filled('certificate_type') && in_array('certificate_type', $cols, true)) {
            $query->where('certificate_type', $request->input('certificate_type'));
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $rows = $query->orderByDesc($orderCol)->get();

        return response()->json([
            'total' => $rows->count(),
            'data'  => $rows,
        ]);
    }

    public function storeCertificate(Request $request): JsonResponse
    {
        if (!Schema::hasTable('certificates')) {
            return response()->json(['message' => 'មិនមានតារាង certificates'], 500);
        }

        $cols = Schema::getColumnListing('certificates');
        $studentName = $request->input('student_name') ?? $request->input('name');
        $class = $request->input('class') ?? $request->input('classroom');
        $type = $request->input('type') ?? $request->input('certificate_type');
        $issueDate = $request->input('issue_date') ?? $request->input('date') ?? Carbon::today()->toDateString();
        $code = $request->input('certificate_number') ?? $request->input('code') ?? ('CERT-' . date('Y') . '-' . strtoupper(Str::random(5)));
        $now = now();

        $payload = array_intersect_key([
            'student_id'         => $request->input('student_id'),
            'certificate_number' => $code,
            'code'               => $code,
            'student_name'       => $studentName,
            'class'              => $class,
            'classroom'          => $class,
            'type'               => $type,
            'certificate_type'   => $type,
            'issue_date'         => $issueDate,
            'status'             => $request->input('status', 'issued'),
            'created_at'         => $now,
            'updated_at'         => $now,
        ], array_flip($cols));

        $id = DB::table('certificates')->insertGetId($payload);

        return response()->json([
            'message' => 'បានចេញវិញ្ញាបនបត្រដោយជោគជ័យ',
            'data'    => DB::table('certificates')->where('id', $id)->first(),
        ], 201);
    }

    public function updateCertificate(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('certificates')) {
            return response()->json(['message' => 'រកមិនឃើញវិញ្ញាបនបត្រ'], 404);
        }

        $validated = $request->validate([
            'status' => 'sometimes|in:approved,issued,pending,rejected,cancelled,draft',
        ]);

        $cols = Schema::getColumnListing('certificates');
        $validated['updated_at'] = now();
        $updateData = array_intersect_key($validated, array_flip($cols));

        if (!empty($updateData)) {
            DB::table('certificates')->where('id', $id)->update($updateData);
        }

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពស្ថានភាពវិញ្ញាបនបត្រដោយជោគជ័យ',
            'data'    => DB::table('certificates')->where('id', $id)->first(),
        ]);
    }

    public function documents(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_documents')) {
            return response()->json(['total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('student_documents');
        $query = DB::table('student_documents');

        if ($request->filled('student_id') && in_array('student_id', $cols, true)) {
            $query->where('student_id', $request->input('student_id'));
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $rows = $query->orderByDesc($orderCol)->get();

        return response()->json([
            'total' => $rows->count(),
            'data'  => $rows,
        ]);
    }

    public function storeDocument(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_documents')) {
            return response()->json(['message' => 'មិនមានតារាង student_documents'], 500);
        }

        $cols = Schema::getColumnListing('student_documents');
        $studentName = $request->input('student_name') ?? $request->input('name');
        $code = $request->input('code') ?? ('DOC-' . strtoupper(Str::random(5)));
        $documentType = $request->input('document_type') ?? $request->input('type');
        $now = now();

        $payload = array_intersect_key([
            'student_id'    => $request->input('student_id'),
            'student_name'  => $studentName,
            'code'          => $code,
            'document_type' => $documentType,
            'file_name'     => $request->input('file_name'),
            'upload_date'   => $request->input('upload_date') ?? Carbon::today()->toDateString(),
            'created_at'    => $now,
            'updated_at'    => $now,
        ], array_flip($cols));

        $id = DB::table('student_documents')->insertGetId($payload);

        return response()->json([
            'message' => 'បានបញ្ចូលឯកសារដោយជោគជ័យ',
            'data'    => DB::table('student_documents')->where('id', $id)->first(),
        ], 201);
    }

    public function destroyDocument(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('student_documents')) {
            return response()->json(['message' => 'រកមិនឃើញឯកសារ'], 404);
        }

        DB::table('student_documents')->where('id', $id)->delete();

        return response()->json(['message' => 'បានលុបឯកសារដោយជោគជ័យ']);
    }

    // ================================================================
    // 8. LIBRARY SUMMARY & LOAN WRAPPERS
    // ================================================================

    public function library(Request $request): JsonResponse
    {
        $totalBooks = 0;
        $availableBooks = 0;
        $categories = [];

        if (Schema::hasTable('books')) {
            $bookCols = Schema::getColumnListing('books');
            if (in_array('quantity', $bookCols, true)) {
                $totalBooks = (int) DB::table('books')->sum('quantity');
            } else {
                $totalBooks = (int) DB::table('books')->count();
            }
            if (in_array('available_quantity', $bookCols, true)) {
                $availableBooks = (int) DB::table('books')->sum('available_quantity');
            }
            if (in_array('category', $bookCols, true)) {
                $categories = DB::table('books')
                    ->select('category as name', DB::raw('COUNT(*) as count'))
                    ->groupBy('category')
                    ->get();
            }
        }

        $borrowedBooks = 0;
        $overdueBooks = 0;
        if (Schema::hasTable('library_loans')) {
            $loanCols = Schema::getColumnListing('library_loans');
            if (in_array('status', $loanCols, true)) {
                $borrowedBooks = (int) DB::table('library_loans')->where('status', 'borrowed')->count();
                if (in_array('due_date', $loanCols, true)) {
                    $overdueBooks = (int) DB::table('library_loans')
                        ->where('status', 'borrowed')
                        ->whereDate('due_date', '<', Carbon::today()->toDateString())
                        ->count();
                }
            }
        }

        return response()->json([
            'stats' => [
                'total_books'     => $totalBooks,
                'available_books' => $availableBooks,
                'borrowed_books'  => $borrowedBooks,
                'overdue_books'   => $overdueBooks,
            ],
            'categories' => $categories,
        ]);
    }

    public function borrowBook(Request $request): JsonResponse
    {
        return app(LibraryLoanController::class)->borrow($request);
    }

    public function borrows(Request $request): JsonResponse
    {
        return app(LibraryLoanController::class)->index($request);
    }

    public function overdueBooks(Request $request): JsonResponse
    {
        return app(LibraryLoanController::class)->overdue($request);
    }

    public function returnBook(Request $request): JsonResponse
    {
        return app(LibraryLoanController::class)->returnBook($request);
    }
}