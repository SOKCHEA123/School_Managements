<?php

namespace App\Http\Controllers\Api\Admin\Assessments;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class GradeCalculationController extends Controller
{
    public function calculate(Request $request): JsonResponse
    {
        try {
            if (!Schema::hasTable('grades')) {
                return response()->json([
                    'message' => 'មិនទាន់មានទិន្នន័យពិន្ទុនៅក្នុងប្រព័ន្ធ',
                    'summary' => [
                        'total_students_calculated' => 0,
                        'grade_distribution'        => [],
                    ],
                ]);
            }

            $query = DB::table('grades');
            if ($request->filled('classroom_id')) {
                $query->where('classroom_id', $request->input('classroom_id'));
            }

            $studentTotals = $query
                ->select('student_id', DB::raw('AVG(score) as average'))
                ->groupBy('student_id')
                ->get();

            return response()->json([
                'message' => 'បានគណនាពិន្ទុសិស្សរួចរាល់',
                'summary' => [
                    'total_students_calculated' => $studentTotals->count(),
                    'items'                     => $studentTotals,
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('GradeCalculationController@calculate failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'បរាជ័យក្នុងការគណនាពិន្ទុ',
            ], 500);
        }
    }

    public function rankings(Request $request): JsonResponse
    {
        try {
            if (!Schema::hasTable('grades')) {
                return response()->json(['rankings' => []]);
            }

            $query = DB::table('grades')
                ->select('student_id', DB::raw('AVG(score) as average'))
                ->groupBy('student_id')
                ->orderByDesc('average');

            if ($request->filled('classroom_id')) {
                $query->where('classroom_id', $request->input('classroom_id'));
            }

            $rankings = $query->get()->values()->map(function ($row, int $index) {
                return [
                    'rank'       => $index + 1,
                    'student_id' => $row->student_id,
                    'average'    => round((float) $row->average, 2),
                ];
            });

            return response()->json([
                'rankings' => $rankings,
            ]);
        } catch (\Throwable $e) {
            Log::error('GradeCalculationController@rankings failed: ' . $e->getMessage());

            return response()->json([
                'rankings' => [],
            ], 500);
        }
    }
}