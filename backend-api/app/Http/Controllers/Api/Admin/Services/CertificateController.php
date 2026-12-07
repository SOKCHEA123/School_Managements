<?php

namespace App\Http\Controllers\Api\Admin\Services;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class CertificateController extends Controller
{
    /**
     * ១. បង្ហាញបញ្ជីលិខិតទាំងអស់ (មាន Search & Filter)
     */
    public function index(Request $request): JsonResponse
    {
        if (!Schema::hasTable('certificates')) {
            return response()->json(['success' => true, 'data' => []]);
        }

        $certCols = Schema::getColumnListing('certificates');
        $query = Certificate::query();

        if (in_array('student_id', $certCols, true) && Schema::hasTable('students')) {
            $studentCols = Schema::getColumnListing('students');
            $desired = ['id', 'full_name_km', 'full_name_en', 'student_code'];
            $select = array_values(array_intersect($desired, $studentCols));
            $query->with('student:' . implode(',', !empty($select) ? $select : ['id']));
        }

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search, $certCols) {
                $hasCondition = false;
                if (in_array('certificate_number', $certCols, true)) {
                    $q->where('certificate_number', 'like', "%{$search}%");
                    $hasCondition = true;
                }
                if (in_array('student_id', $certCols, true) && Schema::hasTable('students')) {
                    $studentCols = Schema::getColumnListing('students');
                    $method = $hasCondition ? 'orWhereHas' : 'whereHas';
                    $q->{$method}('student', function ($sq) use ($search, $studentCols) {
                        $first = true;
                        foreach (['full_name_km', 'full_name_en', 'student_code'] as $col) {
                            if (in_array($col, $studentCols, true)) {
                                $sq->{$first ? 'where' : 'orWhere'}($col, 'like', "%{$search}%");
                                $first = false;
                            }
                        }
                    });
                }
            });
        }

        if ($request->filled('certificate_type') && in_array('certificate_type', $certCols, true)) {
            $query->where('certificate_type', $request->input('certificate_type'));
        }

        if (in_array('issue_date', $certCols, true)) {
            if ($request->filled('from_date')) {
                $query->whereDate('issue_date', '>=', $request->input('from_date'));
            }
            if ($request->filled('to_date')) {
                $query->whereDate('issue_date', '<=', $request->input('to_date'));
            }
        }

        $perPage = max(1, min((int) $request->input('per_page', 15), 100));

        if (in_array('created_at', $certCols, true)) {
            $query->orderByDesc('created_at');
        } elseif (in_array('id', $certCols, true)) {
            $query->orderByDesc('id');
        }

        $certificates = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $certificates,
        ]);
    }

    /**
     * ២. បង្កើតលិខិតថ្មី
     */
    public function store(Request $request): JsonResponse
    {
        $certCols = Schema::hasTable('certificates') ? Schema::getColumnListing('certificates') : [];

        $studentRule = 'required';
        if (Schema::hasTable('students')) {
            $studentRule .= '|exists:students,id';
        }

        $validated = $request->validate([
            'student_id'       => $studentRule,
            'certificate_type' => 'required|in:transcript,enrollment,graduation,recommendation,other',
            'issue_date'       => 'required|date',
            'remarks'          => 'nullable|string',
            'status'           => 'nullable|in:draft,issued,cancelled',
        ]);

        if (in_array('certificate_number', $certCols, true)) {
            do {
                $certificateNumber = 'CERT-' . date('Y') . '-' . strtoupper(Str::random(6));
            } while (Certificate::where('certificate_number', $certificateNumber)->exists());

            $validated['certificate_number'] = $certificateNumber;
        }

        $validated['status'] = $validated['status'] ?? 'issued';

        $payload = !empty($certCols)
            ? array_intersect_key($validated, array_flip($certCols))
            : $validated;

        $certificate = DB::transaction(function () use ($payload) {
            return Certificate::create($payload);
        });

        if (in_array('student_id', $certCols, true) && Schema::hasTable('students')) {
            $certificate->load('student');
        }

        return response()->json([
            'success' => true,
            'message' => 'ចេញលិខិតជោគជ័យ',
            'data'    => $certificate,
        ], 201);
    }

    /**
     * ៣. បង្ហាញលម្អិតលិខិត
     */
    public function show(int|string $id): JsonResponse
    {
        $query = Certificate::query();
        if (Schema::hasTable('certificates') && in_array('student_id', Schema::getColumnListing('certificates'), true) && Schema::hasTable('students')) {
            $query->with('student');
        }

        $certificate = $query->find($id);
        if (!$certificate) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញលិខិត'], 404);
        }

        return response()->json(['success' => true, 'data' => $certificate]);
    }

    /**
     * ៤. កែប្រែលិខិត
     */
    public function update(Request $request, int|string $id): JsonResponse
    {
        $certificate = Certificate::find($id);
        if (!$certificate) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញលិខិត'], 404);
        }

        $validated = $request->validate([
            'certificate_type' => 'sometimes|required|in:transcript,enrollment,graduation,recommendation,other',
            'issue_date'       => 'sometimes|required|date',
            'remarks'          => 'nullable|string',
            'status'           => 'nullable|in:draft,issued,cancelled',
        ]);

        $certCols = Schema::hasTable('certificates') ? Schema::getColumnListing('certificates') : [];
        $payload = !empty($certCols)
            ? array_intersect_key($validated, array_flip($certCols))
            : $validated;

        DB::transaction(function () use ($certificate, $payload) {
            $certificate->update($payload);
        });

        if (in_array('student_id', $certCols, true) && Schema::hasTable('students')) {
            $certificate->load('student');
        }

        return response()->json([
            'success' => true,
            'message' => 'កែប្រែជោគជ័យ',
            'data'    => $certificate,
        ]);
    }

    /**
     * ៥. លុបលិខិត
     */
    public function destroy(int|string $id): JsonResponse
    {
        $certificate = Certificate::find($id);
        if (!$certificate) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញលិខិត'], 404);
        }

        DB::transaction(function () use ($certificate) {
            $certificate->delete();
        });

        return response()->json(['success' => true, 'message' => 'លុបលិខិតជោគជ័យ']);
    }

    /**
     * ៦. មើលលិខិតទាំងអស់របស់សិស្សម្នាក់
     */
    public function studentCertificates(int|string $studentId): JsonResponse
    {
        if (!Schema::hasTable('students')) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញសិស្ស'], 404);
        }

        $student = Student::find($studentId);
        if (!$student) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញសិស្ស'], 404);
        }

        $certificates = collect();
        if (Schema::hasTable('certificates')) {
            $certCols = Schema::getColumnListing('certificates');
            $query = Certificate::query();
            if (in_array('student_id', $certCols, true)) {
                $query->where('student_id', $studentId);
            }
            if (in_array('created_at', $certCols, true)) {
                $query->orderByDesc('created_at');
            } elseif (in_array('id', $certCols, true)) {
                $query->orderByDesc('id');
            }
            $certificates = $query->get();
        }

        $studentCols = Schema::getColumnListing('students');
        $desiredStudentCols = array_values(array_intersect(['id', 'full_name_km', 'full_name_en', 'student_code'], $studentCols));

        return response()->json([
            'success'    => true,
            'student_id' => $studentId,
            'student'    => $student->only($desiredStudentCols),
            'total'      => $certificates->count(),
            'data'       => $certificates,
        ]);
    }

    /**
     * ៧. បង្កើត PDF លិខិត
     */
    public function generatePdf(int|string $id): JsonResponse
    {
        $query = Certificate::query();
        if (Schema::hasTable('certificates') && in_array('student_id', Schema::getColumnListing('certificates'), true) && Schema::hasTable('students')) {
            $query->with('student');
        }

        $certificate = $query->find($id);
        if (!$certificate) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញលិខិត'], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'មុខងារបង្កើត PDF នឹងត្រូវបានអភិវឌ្ឍន៍បន្ថែម',
            'data'    => $certificate,
        ]);
    }

    /**
     * ៨. ស្ថិតិលិខិត
     */
    public function stats(): JsonResponse
    {
        if (!Schema::hasTable('certificates')) {
            return response()->json([
                'success' => true,
                'data'    => [
                    'total'    => 0,
                    'by_type'  => [],
                    'by_month' => [],
                ],
            ]);
        }

        $certCols = Schema::getColumnListing('certificates');
        $total = (int) Certificate::count();

        $byType = collect();
        if (in_array('certificate_type', $certCols, true)) {
            $byType = Certificate::select('certificate_type', DB::raw('count(*) as count'))
                ->groupBy('certificate_type')
                ->get()
                ->pluck('count', 'certificate_type');
        }

        $byMonth = collect();
        if (in_array('issue_date', $certCols, true)) {
            $byMonth = Certificate::select(
                    DB::raw('EXTRACT(MONTH FROM issue_date) as month'),
                    DB::raw('EXTRACT(YEAR FROM issue_date) as year'),
                    DB::raw('count(*) as count')
                )
                ->whereYear('issue_date', Carbon::now()->year)
                ->groupBy('month', 'year')
                ->orderBy('month')
                ->get();
        }

        return response()->json([
            'success' => true,
            'data'    => [
                'total'    => $total,
                'by_type'  => $byType,
                'by_month' => $byMonth,
            ],
        ]);
    }
}