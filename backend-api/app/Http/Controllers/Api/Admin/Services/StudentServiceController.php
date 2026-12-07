<?php

namespace App\Http\Controllers\Api\Admin\Services;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class StudentServiceController extends Controller
{
    public function studentServices(Request $request): JsonResponse
    {
        $activeDisciplines = 0;
        if (Schema::hasTable('disciplines')) {
            $cols = Schema::getColumnListing('disciplines');
            $query = DB::table('disciplines');
            if (in_array('status', $cols, true)) {
                $query->whereIn('status', ['warned', 'active', 'pending']);
            }
            $activeDisciplines = (int) $query->count();
        }

        $certificatesIssued = 0;
        if (Schema::hasTable('certificates')) {
            $cols = Schema::getColumnListing('certificates');
            $query = DB::table('certificates');
            if (in_array('status', $cols, true)) {
                $query->whereIn('status', ['issued', 'approved']);
            }
            $certificatesIssued = (int) $query->count();
        }

        $transfersIn = 0;
        $transfersOut = 0;
        if (Schema::hasTable('student_transfers')) {
            $cols = Schema::getColumnListing('student_transfers');
            if (in_array('transfer_type', $cols, true)) {
                $transfersIn = (int) DB::table('student_transfers')->where('transfer_type', 'in')->count();
                $transfersOut = (int) DB::table('student_transfers')->where('transfer_type', 'out')->count();
            } elseif (in_array('type', $cols, true)) {
                $transfersIn = (int) DB::table('student_transfers')->whereIn('type', ['in', 'transfer_in'])->count();
                $transfersOut = (int) DB::table('student_transfers')->whereIn('type', ['out', 'transfer_out'])->count();
            }
        }

        $documentsCount = Schema::hasTable('student_documents')
            ? (int) DB::table('student_documents')->count()
            : 0;

        $totalStudents = Schema::hasTable('students')
            ? (int) DB::table('students')->count()
            : 0;

        return response()->json([
            'success' => true,
            'data'    => [
                'total_students'      => $totalStudents,
                'transfers_in'        => $transfersIn,
                'transfers_out'       => $transfersOut,
                'active_disciplines'  => $activeDisciplines,
                'certificates_issued' => $certificatesIssued,
                'documents_count'     => $documentsCount,
            ],
            'total_students'      => $totalStudents,
            'transfers_in'        => $transfersIn,
            'transfers_out'       => $transfersOut,
            'active_disciplines'  => $activeDisciplines,
            'certificates_issued' => $certificatesIssued,
            'documents_count'     => $documentsCount,
        ]);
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
            $message = 'បានបញ្ចប់ការសិក្សាសិស្សជោគជ័យ (សរុប ' . count($studentIds) . ' នាក់)';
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
            $message = 'បានដំឡើងថ្នាក់សិស្សទៅកាន់ថ្នាក់ ' . ($targetClass ?? $toClassroomId) . ' ជោគជ័យ (សរុប ' . count($studentIds) . ' នាក់)';
        } else {
            return response()->json([
                'success' => false,
                'message' => 'សូមបញ្ជាក់ថ្នាក់គោលដៅ (to_classroom_id) ឬ action=graduate',
            ], 422);
        }

        if (in_array('updated_at', $cols, true)) {
            $updateData['updated_at'] = now();
        }

        $updatedCount = DB::transaction(function () use ($studentIds, $updateData) {
            if (empty($updateData)) {
                return 0;
            }

            return DB::table('students')->whereIn('id', $studentIds)->update($updateData);
        });

        return response()->json([
            'success'        => true,
            'message'        => $message,
            'promoted_count' => $updatedCount,
        ]);
    }

    public function transfers(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['success' => true, 'total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('student_transfers');
        $hasStudents = Schema::hasTable('students');
        $studentCols = $hasStudents ? Schema::getColumnListing('students') : [];
        $hasClassrooms = Schema::hasTable('classrooms');

        $query = DB::table('student_transfers as st');

        if ($hasStudents && in_array('student_id', $cols, true)) {
            $query->leftJoin('students as s', 'st.student_id', '=', 's.id');
            if ($hasClassrooms && in_array('classroom_id', $studentCols, true)) {
                $query->leftJoin('classrooms as c', 's.classroom_id', '=', 'c.id');
            }
        }

        if ($request->filled('type')) {
            $rawType = strtolower(trim((string) $request->input('type')));
            $mappedType = in_array($rawType, ['out', 'transfer_out', 'external', 'ចេញ'], true) ? 'out' : 'in';
            if (in_array('transfer_type', $cols, true)) {
                $query->where('st.transfer_type', $mappedType);
            } elseif (in_array('type', $cols, true)) {
                $query->where('st.type', $request->input('type'));
            }
        }

        if ($request->filled('search')) {
            $search = '%' . (string) $request->input('search') . '%';
            $query->where(function ($q) use ($search, $cols, $hasStudents, $studentCols, $hasClassrooms) {
                $first = true;
                foreach (['previous_school', 'new_school', 'reason'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}("st.$col", 'like', $search);
                        $first = false;
                    }
                }
                if ($hasStudents) {
                    foreach (['student_code', 'full_name_km', 'full_name_en', 'name'] as $sCol) {
                        if (in_array($sCol, $studentCols, true)) {
                            $q->{$first ? 'where' : 'orWhere'}("s.$sCol", 'like', $search);
                            $first = false;
                        }
                    }
                    if ($hasClassrooms && in_array('classroom_id', $studentCols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}('c.name', 'like', $search);
                        $first = false;
                    }
                }
            });
        }

        $selects = ['st.*'];
        if ($hasStudents) {
            if (in_array('student_code', $studentCols, true)) {
                $selects[] = 's.student_code as joined_student_code';
            }
            if (in_array('full_name_km', $studentCols, true)) {
                $selects[] = 's.full_name_km as joined_name_km';
            }
            if (in_array('full_name_en', $studentCols, true)) {
                $selects[] = 's.full_name_en as joined_name_en';
            }
            if (in_array('name', $studentCols, true)) {
                $selects[] = 's.name as joined_name';
            }
            if ($hasClassrooms && in_array('classroom_id', $studentCols, true)) {
                $selects[] = 'c.name as joined_classroom_name';
            }
        }

        $orderCol = in_array('id', $cols, true) ? 'st.id' : 'st.' . $cols[0];
        $rows = $query->select($selects)->orderByDesc($orderCol)->get()->map(function ($row) {
            $typeVal = $row->transfer_type ?? ($row->type ?? 'in');
            $studentName = $row->joined_name_km
                ?? ($row->joined_name_en
                ?? ($row->joined_name
                ?? ($row->student_name ?? ($row->name ?? ''))));
            $codeVal = $row->joined_student_code
                ?? ($row->student_code ?? ($row->code ?? ''));
            $schoolVal = $row->new_school
                ?? ($row->previous_school
                ?? ($row->school ?? ''));
            $classVal = $row->joined_classroom_name
                ?? ($row->classroom ?? ($row->class ?? ''));
            $dateVal = $row->transfer_date ?? ($row->date ?? null);

            $row->code = $codeVal;
            $row->student_code = $codeVal;
            $row->name = $studentName;
            $row->student_name = $studentName;
            $row->type = $typeVal === 'out' ? 'transfer_out' : 'transfer_in';
            $row->transfer_type = $typeVal;
            $row->school = $schoolVal;
            $row->class = $classVal;
            $row->classroom = $classVal;
            $row->date = $dateVal;
            $row->transfer_date = $dateVal;

            unset(
                $row->joined_student_code,
                $row->joined_name_km,
                $row->joined_name_en,
                $row->joined_name,
                $row->joined_classroom_name
            );

            return $row;
        });

        return response()->json([
            'success' => true,
            'total'   => $rows->count(),
            'data'    => $rows,
        ]);
    }

    public function storeTransfer(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['success' => false, 'message' => 'មិនមានតារាង student_transfers'], 500);
        }

        try {
            $cols = Schema::getColumnListing('student_transfers');
            $hasStudents = Schema::hasTable('students');
            $studentCols = $hasStudents ? Schema::getColumnListing('students') : [];

            $rawStudentId = $request->input('student_id')
                ?? $request->input('studentId')
                ?? null;

            $student = null;
            if ($hasStudents && is_numeric($rawStudentId)) {
                $student = DB::table('students')->where('id', (int) $rawStudentId)->first();
            }

            $lookupCode = trim((string) ($request->input('student_code') ?? $request->input('code') ?? ''));
            if (!$student && $hasStudents && $lookupCode !== '' && in_array('student_code', $studentCols, true)) {
                $student = DB::table('students')->where('student_code', $lookupCode)->first();
            }

            $lookupName = trim((string) ($request->input('student_name') ?? $request->input('name') ?? ''));
            if (!$student && $hasStudents && $lookupName !== '') {
                $student = DB::table('students')->where(function ($q) use ($lookupName, $studentCols) {
                    $first = true;
                    foreach (['full_name_km', 'full_name_en', 'name'] as $nameCol) {
                        if (in_array($nameCol, $studentCols, true)) {
                            $q->{$first ? 'where' : 'orWhere'}($nameCol, $lookupName);
                            $first = false;
                        }
                    }
                })->first();
            }

            if (!$student && $hasStudents && in_array('student_id', $cols, true)) {
                $student = DB::table('students')->orderBy('id')->first();
            }

            if (!$student && in_array('student_id', $cols, true)) {
                return response()->json([
                    'success' => false,
                    'message' => 'មិនមានទិន្នន័យសិស្សក្នុងប្រព័ន្ធសម្រាប់កត់ត្រាការផ្ទេរទេ',
                ], 422);
            }

            $studentId = $student ? (int) $student->id : null;

            $rawType = strtolower(trim((string) ($request->input('transfer_type') ?? $request->input('type') ?? 'in')));
            $transferType = in_array($rawType, ['out', 'transfer_out', 'external', 'ចេញ'], true)
                ? 'out'
                : 'in';

            $school = $request->input('school');
            $previousSchool = $request->input('previous_school')
                ?? $request->input('from_school')
                ?? ($transferType === 'in' ? $school : null);
            $newSchool = $request->input('new_school')
                ?? $request->input('to_school')
                ?? ($transferType === 'out' ? $school : null);

            $transferDate = $request->input('transfer_date')
                ?: ($request->input('date') ?: Carbon::today()->toDateString());

            $reason = $request->input('reason') ?? $request->input('remark');
            $now = now();

            $record = DB::transaction(function () use ($cols, $studentId, $transferType, $transferDate, $previousSchool, $newSchool, $reason, $now) {
                $payload = array_intersect_key([
                    'student_id'      => $studentId,
                    'transfer_type'   => $transferType,
                    'transfer_date'   => $transferDate,
                    'previous_school' => $previousSchool,
                    'new_school'      => $newSchool,
                    'reason'          => $reason,
                    'created_at'      => $now,
                    'updated_at'      => $now,
                ], array_flip($cols));

                $id = DB::table('student_transfers')->insertGetId($payload);

                return DB::table('student_transfers')->where('id', $id)->first();
            });

            return response()->json([
                'success' => true,
                'message' => 'បានកត់ត្រាការផ្ទេរការសិក្សាជោគជ័យ',
                'data'    => $record,
            ], 201);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'មិនអាចកត់ត្រាការផ្ទេរការសិក្សាបានទេ: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function updateTransfer(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាផ្ទេរ'], 404);
        }

        $exists = DB::table('student_transfers')->where('id', $id)->exists();
        if (!$exists) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាផ្ទេរ'], 404);
        }

        $validated = $request->validate([
            'transfer_type'   => 'sometimes|in:in,out,transfer_in,transfer_out',
            'type'            => 'sometimes|in:in,out,transfer_in,transfer_out',
            'previous_school' => 'sometimes|nullable|string|max:255',
            'new_school'      => 'sometimes|nullable|string|max:255',
            'school'          => 'sometimes|nullable|string|max:255',
            'transfer_date'   => 'sometimes|nullable|date',
            'date'            => 'sometimes|nullable|date',
            'reason'          => 'sometimes|nullable|string',
        ]);

        if (isset($validated['transfer_type']) || isset($validated['type'])) {
            $rawType = strtolower(trim((string) ($validated['transfer_type'] ?? $validated['type'])));
            $validated['transfer_type'] = in_array($rawType, ['out', 'transfer_out'], true) ? 'out' : 'in';
        }
        if (isset($validated['date']) && !isset($validated['transfer_date'])) {
            $validated['transfer_date'] = $validated['date'];
        }

        $cols = Schema::getColumnListing('student_transfers');
        $validated['updated_at'] = now();
        $updateData = array_intersect_key($validated, array_flip($cols));

        DB::transaction(function () use ($id, $updateData) {
            if (!empty($updateData)) {
                DB::table('student_transfers')->where('id', $id)->update($updateData);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពការផ្ទេរដោយជោគជ័យ',
            'data'    => DB::table('student_transfers')->where('id', $id)->first(),
        ]);
    }

    public function destroyTransfer(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('student_transfers')) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាផ្ទេរ'], 404);
        }

        $deleted = DB::transaction(fn () => DB::table('student_transfers')->where('id', $id)->delete());
        if (!$deleted) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាផ្ទេរ'], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'បានលុបកំណត់ត្រាផ្ទេរដោយជោគជ័យ',
        ]);
    }

    public function disciplines(Request $request): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['success' => true, 'total' => 0, 'data' => []]);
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
            'success' => true,
            'total'   => $rows->count(),
            'data'    => $rows,
        ]);
    }

    public function storeDiscipline(Request $request): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['success' => false, 'message' => 'មិនមានតារាង disciplines'], 500);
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

        $id = DB::transaction(fn () => DB::table('disciplines')->insertGetId($payload));
        $record = DB::table('disciplines')->where('id', $id)->first();

        return response()->json([
            'success' => true,
            'message' => 'បានកត់ត្រាវិន័យសិស្សជោគជ័យ',
            'data'    => $record,
        ], 201);
    }

    public function updateDiscipline(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
        }

        $exists = DB::table('disciplines')->where('id', $id)->exists();
        if (!$exists) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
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
        DB::transaction(function () use ($id, $updateData) {
            if (!empty($updateData)) {
                DB::table('disciplines')->where('id', $id)->update($updateData);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពកំណត់ត្រាវិន័យដោយជោគជ័យ',
            'data'    => DB::table('disciplines')->where('id', $id)->first(),
        ]);
    }

    public function destroyDiscipline(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('disciplines')) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
        }

        $deleted = DB::transaction(fn () => DB::table('disciplines')->where('id', $id)->delete());
        if (!$deleted) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញកំណត់ត្រាវិន័យ'], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'បានលុបកំណត់ត្រាវិន័យដោយជោគជ័យ',
        ]);
    }

    public function documents(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_documents')) {
            return response()->json(['success' => true, 'total' => 0, 'data' => []]);
        }

        $cols = Schema::getColumnListing('student_documents');
        $query = DB::table('student_documents');

        if ($request->filled('student_id') && in_array('student_id', $cols, true)) {
            $query->where('student_id', $request->input('student_id'));
        }

        if ($request->filled('search')) {
            $search = '%' . (string) $request->input('search') . '%';
            $query->where(function ($q) use ($search, $cols) {
                $first = true;
                foreach (['student_name', 'code', 'document_type', 'file_name'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}($col, 'like', $search);
                        $first = false;
                    }
                }
            });
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $rows = $query->orderByDesc($orderCol)->get();

        return response()->json([
            'success' => true,
            'total'   => $rows->count(),
            'data'    => $rows,
        ]);
    }

    public function storeDocument(Request $request): JsonResponse
    {
        if (!Schema::hasTable('student_documents')) {
            return response()->json(['success' => false, 'message' => 'មិនមានតារាង student_documents'], 500);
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

        $id = DB::transaction(fn () => DB::table('student_documents')->insertGetId($payload));
        $record = DB::table('student_documents')->where('id', $id)->first();

        return response()->json([
            'success' => true,
            'message' => 'បានបញ្ចូលឯកសារដោយជោគជ័យ',
            'data'    => $record,
        ], 201);
    }

    public function destroyDocument(int|string $id): JsonResponse
    {
        if (!Schema::hasTable('student_documents')) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញឯកសារ'], 404);
        }

        $deleted = DB::transaction(fn () => DB::table('student_documents')->where('id', $id)->delete());
        if (!$deleted) {
            return response()->json(['success' => false, 'message' => 'រកមិនឃើញឯកសារ'], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'បានលុបឯកសារដោយជោគជ័យ',
        ]);
    }
}