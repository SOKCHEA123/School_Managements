<?php

namespace App\Http\Controllers\Api\Admin\Academic;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Classroom;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class ClassroomController extends Controller
{
    protected function getCurrentAcademicYearId(): ?int
    {
        try {
            $year = AcademicYear::orderByDesc('is_current')->orderByDesc('id')->first();
            return $year?->id;
        } catch (\Throwable $e) {
            Log::warning('Could not fetch academic year: ' . $e->getMessage());
            return null;
        }
    }

    public function index(): JsonResponse
    {
        try {
            $classrooms = Classroom::with('homeroomTeacher')
                ->orderBy('grade_level')
                ->orderBy('name')
                ->get();

            return response()->json($classrooms);
        } catch (\Throwable $e) {
            Log::error('Classroom index error: ' . $e->getMessage());
            return response()->json([], 200);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'             => 'required|string|max:50',
            'grade_level'      => 'required|integer|between:7,12',
            'stream'           => 'nullable|string',
            'room_number'      => 'nullable|string|max:50',
            'academic_year_id' => 'nullable|integer',
        ]);

        try {
            $classroomCols = Schema::getColumnListing('classrooms');
            $streamVal = in_array($validated['stream'] ?? '', ['science', 'social_science'])
                ? $validated['stream']
                : 'none';

            $yearId = $validated['academic_year_id'] ?? $this->getCurrentAcademicYearId();

            $classroomData = [
                'name'             => $validated['name'],
                'grade_level'      => $validated['grade_level'],
                'stream'           => $streamVal,
                'room_number'      => $validated['room_number'] ?? null,
                'academic_year_id' => $yearId,
            ];

            $insertData = array_intersect_key($classroomData, array_flip($classroomCols));
            $classroom = Classroom::create($insertData);

            return response()->json([
                'message' => 'បានបង្កើតថ្នាក់រៀនដោយជោគជ័យ',
                'data'    => $classroom,
            ], 201);
        } catch (\Throwable $e) {
            Log::error('Classroom store error: ' . $e->getMessage());
            return response()->json([
                'message' => 'បរាជ័យក្នុងការបង្កើតថ្នាក់រៀន៖ ' . $e->getMessage(),
            ], 422);
        }
    }

    public function show($id): JsonResponse
    {
        $classroom = Classroom::with('homeroomTeacher')->findOrFail($id);
        return response()->json($classroom);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'sometimes|string|max:50',
            'grade_level' => 'sometimes|integer|between:7,12',
            'stream'      => 'nullable|string',
            'room_number' => 'nullable|string|max:50',
        ]);

        $classroom = Classroom::findOrFail($id);
        $classroomCols = Schema::getColumnListing('classrooms');
        $updateData = array_intersect_key($validated, array_flip($classroomCols));

        $classroom->update($updateData);

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពថ្នាក់រៀនដោយជោគជ័យ',
            'data'    => $classroom,
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $classroom = Classroom::findOrFail($id);
        $classroom->delete();

        return response()->json(['message' => 'បានលុបថ្នាក់រៀនដោយជោគជ័យ']);
    }

    public function gradeLevels(): JsonResponse
    {
        return response()->json(collect(range(7, 12))->map(fn (int $level) => [
            'level'   => $level,
            'name_km' => 'ថ្នាក់ទី ' . $level,
            'name_en' => 'Grade ' . $level,
            'streams' => $level >= 11 ? ['science', 'social_science'] : ['none'],
        ])->values());
    }
}