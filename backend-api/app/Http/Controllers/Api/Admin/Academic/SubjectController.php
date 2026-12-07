<?php

namespace App\Http\Controllers\Api\Admin\Academic;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubjectController extends Controller
{
    public function index(): JsonResponse
    {
        $subjects = Subject::orderBy('name')->get();
        return response()->json($subjects);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'code'        => 'nullable|string|max:50',
            'coefficient' => 'nullable|integer',
            'grade_level' => 'nullable|integer',
        ]);

        $subject = Subject::create($validated);

        return response()->json([
            'message' => 'បានបង្កើតមុខវិជ្ជាថ្មីដោយជោគជ័យ',
            'data'    => $subject,
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $subject = Subject::findOrFail($id);
        return response()->json($subject);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'sometimes|string|max:255',
            'code'        => 'nullable|string|max:50',
            'coefficient' => 'nullable|integer',
            'grade_level' => 'nullable|integer',
        ]);

        $subject = Subject::findOrFail($id);
        $subject->update($validated);

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពមុខវិជ្ជាដោយជោគជ័យ',
            'data'    => $subject,
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $subject = Subject::findOrFail($id);
        $subject->delete();

        return response()->json(['message' => 'បានលុបមុខវិជ្ជាដោយជោគជ័យ']);
    }
}