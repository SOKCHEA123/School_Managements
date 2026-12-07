<?php

namespace App\Http\Controllers\Api\Admin\People;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class ParentController extends Controller
{
    public function parents(Request $request): JsonResponse
    {
        try {
            $search  = trim((string) $request->input('search', ''));
            $perPage = max(1, min((int) $request->input('per_page', 15), 100));

            if (Schema::hasTable('parents')) {
                $cols  = Schema::getColumnListing('parents');
                $query = DB::table('parents');

                if ($search !== '') {
                    $query->where(function ($q) use ($search, $cols) {
                        foreach (['name_km', 'name_en', 'full_name_km', 'full_name_en', 'name', 'phone', 'email', 'father_name', 'mother_name'] as $col) {
                            if (in_array($col, $cols, true)) {
                                $q->orWhere($col, 'like', "%{$search}%");
                            }
                        }
                    });
                }

                $orderCol  = in_array('id', $cols, true) ? 'id' : $cols[0];
                $paginated = $query->orderByDesc($orderCol)->paginate($perPage);

                return response()->json([
                    'success' => true,
                    'data'    => $paginated->items(),
                    'meta'    => [
                        'current_page' => $paginated->currentPage(),
                        'last_page'    => $paginated->lastPage(),
                        'per_page'     => $paginated->perPage(),
                        'total'        => $paginated->total(),
                    ],
                ]);
            }

            if (!Schema::hasTable('students')) {
                return response()->json([
                    'success' => true,
                    'total'   => 0,
                    'data'    => [],
                ]);
            }

            // Fallback: ទាញព័ត៌មានអាណាព្យាបាលពីតារាង students
            $studentCols = Schema::getColumnListing('students');
            $query       = Student::query();

            if ($search !== '') {
                $query->where(function ($q) use ($search, $studentCols) {
                    foreach (['father_name', 'mother_name', 'parent_phone', 'full_name_km', 'student_code'] as $col) {
                        if (in_array($col, $studentCols, true)) {
                            $q->orWhere($col, 'like', "%{$search}%");
                        }
                    }
                });
            }

            $students = $query->orderByDesc('id')->get();
            $items    = $students->map(function (Student $student) {
                return [
                    'id'              => $student->id,
                    'student_id'      => $student->id,
                    'student_code'    => $student->student_code ?? null,
                    'student_name_km' => $student->full_name_km ?? ($student->name ?? null),
                    'father_name'     => $student->father_name ?? null,
                    'mother_name'     => $student->mother_name ?? null,
                    'parent_phone'    => $student->parent_phone ?? null,
                    'address'         => $student->current_address ?? null,
                ];
            });

            return response()->json([
                'success' => true,
                'total'   => $items->count(),
                'data'    => $items->values(),
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការទាញយកបញ្ជីអាណាព្យាបាល',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function storeParent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            // ✅ column ពិតក្នុង table parents (required ព្រោះ DB តម្រូវ)
            'name_km'      => 'required|string|max:255',
            'name_en'      => 'required|string|max:255',
            'relationship' => 'nullable|string|max:50',

            // ✅ field ចាស់ (សម្រាប់ compatibility)
            'full_name_km' => 'nullable|string|max:255',
            'full_name_en' => 'nullable|string|max:255',
            'name'         => 'nullable|string|max:255',
            'phone'        => 'nullable|string|max:30',
            'email'        => 'nullable|email|max:255',
            'password'     => 'nullable|string|min:6',
            'address'      => 'nullable|string|max:255',
            'occupation'   => 'nullable|string|max:255',
            'student_id'   => 'nullable|integer',
            'father_name'  => 'nullable|string|max:255',
            'mother_name'  => 'nullable|string|max:255',
        ]);

        // ✅ គាំទ្រ Front-end ចាស់៖ map full_name_* → name_*
        if (empty($validated['name_km']) && !empty($validated['full_name_km'])) {
            $validated['name_km'] = $validated['full_name_km'];
        }
        if (empty($validated['name_en']) && !empty($validated['full_name_en'])) {
            $validated['name_en'] = $validated['full_name_en'];
        }

        try {
            if (Schema::hasTable('parents')) {
                $cols    = Schema::getColumnListing('parents');
                $payload = $validated;

                // បង្កើត user បើមាន email + password
                if (!empty($payload['email']) && Schema::hasTable('users')) {
                    $user = User::where('email', strtolower(trim((string) $payload['email'])))->first();
                    if (!$user && !empty($payload['password'])) {
                        $user = User::create([
                            'name'     => $payload['name_km'] ?? $payload['full_name_km'] ?? $payload['name'] ?? 'Parent',
                            'email'    => strtolower(trim((string) $payload['email'])),
                            'password' => Hash::make((string) $payload['password']),
                        ]);
                        if (method_exists($user, 'assignRole')) {
                            try {
                                $user->assignRole('parent');
                            } catch (\Throwable $e) {
                            }
                        }
                    }
                    if ($user && in_array('user_id', $cols, true)) {
                        $payload['user_id'] = $user->id;
                    }
                }

                unset($payload['password']);

                // ✅ ត្រូវរក្សា field ដែលត្រូវនឹង column ពិត
                $insertData = array_intersect_key($payload, array_flip($cols));

                // ✅ safety net — បើ DB តម្រូវ name_km/name_en ហើយវា null → បង្ហោះ error ច្បាស់
                if (in_array('name_km', $cols, true) && empty($insertData['name_km'])) {
                    return response()->json([
                        'success' => false,
                        'message' => 'សូមបញ្ចូលឈ្មោះអាណាព្យាបាលជាភាសាខ្មែរ (name_km)',
                    ], 422);
                }
                if (in_array('name_en', $cols, true) && empty($insertData['name_en'])) {
                    return response()->json([
                        'success' => false,
                        'message' => 'សូមបញ្ចូលឈ្មោះអាណាព្យាបាលជាភាសាអង់គ្លេស (name_en)',
                    ], 422);
                }

                if (in_array('created_at', $cols, true)) {
                    $insertData['created_at'] = now();
                }
                if (in_array('updated_at', $cols, true)) {
                    $insertData['updated_at'] = now();
                }
                if (in_array('status', $cols, true) && empty($insertData['status'])) {
                    $insertData['status'] = 'active';
                }

                $id     = DB::table('parents')->insertGetId($insertData);
                $record = DB::table('parents')->where('id', $id)->first();

                return response()->json([
                    'success' => true,
                    'message' => 'បានបន្ថែមព័ត៌មានអាណាព្យាបាលដោយជោគជ័យ',
                    'data'    => $record,
                ], 201);
            }

            if (!empty($validated['student_id']) && Schema::hasTable('students')) {
                $student     = Student::findOrFail($validated['student_id']);
                $studentCols = Schema::getColumnListing('students');
                $updateData  = array_intersect_key([
                    'father_name'     => $validated['father_name'] ?? $student->father_name,
                    'mother_name'     => $validated['mother_name'] ?? $student->mother_name,
                    'parent_phone'    => $validated['phone'] ?? $student->parent_phone,
                    'current_address' => $validated['address'] ?? $student->current_address,
                ], array_flip($studentCols));

                $student->update($updateData);

                return response()->json([
                    'success' => true,
                    'message' => 'បានធ្វើបច្ចុប្បន្នភាពព័ត៌មានអាណាព្យាបាលរបស់សិស្សដោយជោគជ័យ',
                    'data'    => $student->fresh(),
                ], 201);
            }

            return response()->json([
                'success' => false,
                'message' => 'មិនទាន់មានតារាង parents និងមិនបានបញ្ជាក់ student_id',
            ], 422);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'បរាជ័យក្នុងការរក្សាទុកព័ត៌មានអាណាព្យាបាល',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function showParent(int|string $id): JsonResponse
    {
        if (Schema::hasTable('parents')) {
            $parent = DB::table('parents')->where('id', $id)->first();
            if (!$parent) {
                return response()->json(['message' => 'រកមិនឃើញទិន្នន័យអាណាព្យាបាល'], 404);
            }

            return response()->json([
                'success' => true,
                'data'    => $parent,
            ]);
        }

        $student = Student::findOrFail($id);

        return response()->json([
            'success' => true,
            'data'    => [
                'id'           => $student->id,
                'student_id'   => $student->id,
                'father_name'  => $student->father_name ?? null,
                'mother_name'  => $student->mother_name ?? null,
                'parent_phone' => $student->parent_phone ?? null,
                'address'      => $student->current_address ?? null,
            ],
        ]);
    }

    public function updateParent(Request $request, int|string $id): JsonResponse
    {
        $validated = $request->validate([
            // ✅ column ពិត
            'name_km'      => 'sometimes|required|string|max:255',
            'name_en'      => 'sometimes|required|string|max:255',
            'relationship' => 'nullable|string|max:50',

            // ✅ field ចាស់
            'full_name_km' => 'nullable|string|max:255',
            'full_name_en' => 'nullable|string|max:255',
            'name'         => 'nullable|string|max:255',
            'phone'        => 'nullable|string|max:30',
            'email'        => 'nullable|email|max:255',
            'address'      => 'nullable|string|max:255',
            'occupation'   => 'nullable|string|max:255',
            'father_name'  => 'nullable|string|max:255',
            'mother_name'  => 'nullable|string|max:255',
        ]);

        // ✅ map field ចាស់ → name_*
        if (empty($validated['name_km']) && !empty($validated['full_name_km'])) {
            $validated['name_km'] = $validated['full_name_km'];
        }
        if (empty($validated['name_en']) && !empty($validated['full_name_en'])) {
            $validated['name_en'] = $validated['full_name_en'];
        }

        if (Schema::hasTable('parents')) {
            $exists = DB::table('parents')->where('id', $id)->exists();
            if (!$exists) {
                return response()->json(['message' => 'រកមិនឃើញទិន្នន័យអាណាព្យាបាល'], 404);
            }

            $cols       = Schema::getColumnListing('parents');
            $updateData = array_intersect_key($validated, array_flip($cols));

            if (in_array('updated_at', $cols, true)) {
                $updateData['updated_at'] = now();
            }

            DB::table('parents')->where('id', $id)->update($updateData);
            $updated = DB::table('parents')->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'message' => 'បានកែប្រែព័ត៌មានអាណាព្យាបាលដោយជោគជ័យ',
                'data'    => $updated,
            ]);
        }

        $student     = Student::findOrFail($id);
        $studentCols = Schema::getColumnListing('students');
        $updateData  = array_intersect_key([
            'father_name'     => $validated['father_name'] ?? $student->father_name,
            'mother_name'     => $validated['mother_name'] ?? $student->mother_name,
            'parent_phone'    => $validated['phone'] ?? $student->parent_phone,
            'current_address' => $validated['address'] ?? $student->current_address,
        ], array_flip($studentCols));

        $student->update($updateData);

        return response()->json([
            'success' => true,
            'message' => 'បានកែប្រែព័ត៌មានអាណាព្យាបាលដោយជោគជ័យ',
            'data'    => $student->fresh(),
        ]);
    }

    public function destroyParent(int|string $id): JsonResponse
    {
        if (Schema::hasTable('parents')) {
            $deleted = DB::table('parents')->where('id', $id)->delete();
            if (!$deleted) {
                return response()->json(['message' => 'រកមិនឃើញទិន្នន័យអាណាព្យាបាល'], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'បានលុបព័ត៌មានអាណាព្យាបាលដោយជោគជ័យ',
            ]);
        }

        $student     = Student::findOrFail($id);
        $studentCols = Schema::getColumnListing('students');
        $clearData   = array_intersect_key([
            'father_name'  => null,
            'mother_name'  => null,
            'parent_phone' => null,
        ], array_flip($studentCols));

        $student->update($clearData);

        return response()->json([
            'success' => true,
            'message' => 'បានសម្អាតព័ត៌មានអាណាព្យាបាលដោយជោគជ័យ',
        ]);
    }
}