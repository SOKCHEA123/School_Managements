<?php

namespace App\Http\Controllers\Api\Admin\Assessments;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class ReportCardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            if (!Schema::hasTable('grades')) {
                return response()->json(['cards' => []]);
            }

            $query = DB::table('grades')
                ->select('student_id', DB::raw('AVG(score) as average'))
                ->groupBy('student_id');

            if ($request->filled('classroom_id')) {
                $query->where('classroom_id', $request->input('classroom_id'));
            }

            $cards = $query->get()->map(function ($row) {
                $avg = round((float) $row->average, 2);

                return [
                    'student_id' => $row->student_id,
                    'average'    => $avg,
                    'status'     => $avg >= 5 ? 'ជាប់' : 'ធ្លាក់',
                ];
            });

            return response()->json([
                'cards' => $cards,
            ]);
        } catch (\Throwable $e) {
            Log::error('ReportCardController@index failed: ' . $e->getMessage());

            return response()->json([
                'cards' => [],
            ], 500);
        }
    }

    public function showByStudent(int $studentId): JsonResponse
    {
        try {
            if (!Schema::hasTable('grades')) {
                return response()->json([
                    'student_id' => $studentId,
                    'grades'     => [],
                ]);
            }

            $grades = DB::table('grades')
                ->where('student_id', $studentId)
                ->get();

            $avg = $grades->isNotEmpty()
                ? round((float) $grades->avg('score'), 2)
                : 0.0;

            return response()->json([
                'student_id' => $studentId,
                'average'    => $avg,
                'status'     => $avg >= 5 ? 'ជាប់' : 'ធ្លាក់',
                'grades'     => $grades,
            ]);
        } catch (\Throwable $e) {
            Log::error('ReportCardController@showByStudent failed: ' . $e->getMessage());

            return response()->json([
                'student_id' => $studentId,
                'grades'     => [],
            ], 500);
        }
    }
}