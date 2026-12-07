<?php

namespace App\Http\Controllers\Api\Admin\Academic;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AcademicYearController extends Controller
{
    public function index(): JsonResponse
    {
        $years = AcademicYear::orderByDesc('id')->get();
        return response()->json($years);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'       => 'required|string|max:50',
            'start_date' => 'required|date',
            'end_date'   => 'required|date',
            'is_current' => 'nullable|boolean',
        ]);

        $year = AcademicYear::create($validated);

        return response()->json([
            'message' => 'បានបង្កើតឆ្នាំសិក្សាថ្មីដោយជោគជ័យ',
            'data'    => $year,
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $year = AcademicYear::findOrFail($id);
        return response()->json($year);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'name'       => 'sometimes|string|max:50',
            'start_date' => 'sometimes|date',
            'end_date'   => 'sometimes|date',
            'is_current' => 'nullable|boolean',
        ]);

        $year = AcademicYear::findOrFail($id);
        $year->update($validated);

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពឆ្នាំសិក្សាដោយជោគជ័យ',
            'data'    => $year,
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $year = AcademicYear::findOrFail($id);
        $year->delete();

        return response()->json(['message' => 'បានលុបឆ្នាំសិក្សាដោយជោគជ័យ']);
    }
}