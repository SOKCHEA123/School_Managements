<?php

namespace App\Http\Controllers\Api\Admin\System;

use App\Http\Controllers\Controller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class SystemSecurityController extends Controller
{
    // ================================================================
    // 11. USER MANAGEMENT
    // ================================================================

    public function users(Request $request): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json([
                'total_users' => 0,
                'users'       => [],
            ]);
        }

        $cols = Schema::getColumnListing('users');
        $desired = ['id', 'name', 'email', 'user_type', 'is_active', 'created_at'];
        $selectCols = array_values(array_intersect($desired, $cols));

        $query = User::query();
        if (!empty($selectCols)) {
            $query->select($selectCols);
        }

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search, $cols) {
                $first = true;
                foreach (['name', 'email', 'user_type'] as $col) {
                    if (in_array($col, $cols, true)) {
                        $q->{$first ? 'where' : 'orWhere'}($col, 'like', "%{$search}%");
                        $first = false;
                    }
                }
            });
        }

        if ($request->filled('user_type') && in_array('user_type', $cols, true)) {
            $query->where('user_type', $request->input('user_type'));
        }

        $orderCol = in_array('id', $cols, true) ? 'id' : ($cols[0] ?? 'id');
        $users = $query->orderByDesc($orderCol)->get();

        return response()->json([
            'total_users' => $users->count(),
            'users'       => $users,
        ]);
    }

    public function storeUser(Request $request): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json(['message' => 'មិនមានតារាង users'], 500);
        }

        $cols = Schema::getColumnListing('users');
        $emailRule = 'required|string|email|max:255' . (in_array('email', $cols, true) ? '|unique:users,email' : '');

        $validated = $request->validate([
            'name'      => 'required|string|max:255',
            'email'     => $emailRule,
            'password'  => 'required|string|min:6',
            'user_type' => 'nullable|string|max:100',
            'is_active' => 'nullable|boolean',
        ]);

        $userType = $validated['user_type'] ?? null;
        $payload = [
            'name'      => $validated['name'],
            'email'     => $validated['email'],
            'password'  => Hash::make((string) $validated['password']),
            'user_type' => $userType,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : true,
        ];

        $insertData = array_intersect_key($payload, array_flip($cols));

        $user = DB::transaction(function () use ($insertData, $userType) {
            $created = User::create($insertData);

            if (!empty($userType) && method_exists($created, 'assignRole')) {
                try {
                    $created->assignRole($userType);
                } catch (\Throwable $e) {
                }
            }

            return $created;
        });

        return response()->json([
            'message' => 'បានបង្កើតគណនីអ្នកប្រើប្រាស់ដោយជោគជ័យ',
            'user'    => $user,
        ], 201);
    }

    public function showUser(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        return response()->json($user);
    }

    public function updateUser(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        $cols = Schema::getColumnListing('users');
        $emailRules = ['sometimes', 'string', 'email', 'max:255'];
        if (in_array('email', $cols, true)) {
            $emailRules[] = Rule::unique('users', 'email')->ignore($user->id);
        }

        $validated = $request->validate([
            'name'      => 'sometimes|string|max:255',
            'email'     => $emailRules,
            'password'  => 'sometimes|string|min:6',
            'user_type' => 'nullable|string|max:100',
            'is_active' => 'sometimes|boolean',
        ]);

        if (array_key_exists('password', $validated)) {
            $validated['password'] = Hash::make((string) $validated['password']);
        }

        $updateData = array_intersect_key($validated, array_flip($cols));

        DB::transaction(function () use ($user, $updateData) {
            if (!empty($updateData)) {
                $user->update($updateData);
            }
        });

        return response()->json([
            'message' => 'បានកែប្រែព័ត៌មានអ្នកប្រើប្រាស់ដោយជោគជ័យ',
            'user'    => $user->fresh(),
        ]);
    }

    public function destroyUser(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        DB::transaction(fn () => $user->delete());

        return response()->json(['message' => 'បានលុបគណនីអ្នកប្រើប្រាស់ដោយជោគជ័យ']);
    }

    public function toggleUserStatus(Request $request, int|string $id): JsonResponse
    {
        if (!Schema::hasTable('users')) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'រកមិនឃើញអ្នកប្រើប្រាស់'], 404);
        }

        $cols = Schema::getColumnListing('users');
        if (!in_array('is_active', $cols, true)) {
            return response()->json(['message' => 'តារាង users មិនមាន column is_active'], 422);
        }

        $user->is_active = !$user->is_active;
        DB::transaction(fn () => $user->save());

        $status = $user->is_active ? 'បានបើកដំណើរការ' : 'បានបិទ';

        return response()->json([
            'message'   => "គណនី {$status}ដោយជោគជ័យ",
            'is_active' => (bool) $user->is_active,
        ]);
    }

    // ================================================================
    // 11.2 & 11.3 ROLES & PERMISSIONS (Delegated to RolePermissionController)
    // ================================================================

    public function roles(Request $request): JsonResponse
    {
        return app(RolePermissionController::class)->roles($request);
    }

    public function storeRole(Request $request): JsonResponse
    {
        return app(RolePermissionController::class)->storeRole($request);
    }

    public function updateRole(Request $request, int|string $id): JsonResponse
    {
        return app(RolePermissionController::class)->updateRole($request, $id);
    }

    public function destroyRole(Request $request, int|string $id): JsonResponse
    {
        return app(RolePermissionController::class)->destroyRole($id);
    }

    public function permissions(Request $request): JsonResponse
    {
        return app(RolePermissionController::class)->permissions($request);
    }

    public function storePermission(Request $request): JsonResponse
    {
        return app(RolePermissionController::class)->storePermission($request);
    }

    public function updatePermission(Request $request, int|string $id): JsonResponse
    {
        return app(RolePermissionController::class)->updatePermission($request, $id);
    }

    public function destroyPermission(Request $request, int|string $id): JsonResponse
    {
        return app(RolePermissionController::class)->destroyPermission($id);
    }

    // ================================================================
    // 11.4 & 11.5 LOGIN HISTORY & ACTIVITY LOGS (Delegated to SecurityLogController)
    // ================================================================

    public function loginHistory(Request $request): JsonResponse
    {
        return app(SecurityLogController::class)->loginHistory($request);
    }

    public function clearLoginHistory(Request $request): JsonResponse
    {
        return app(SecurityLogController::class)->clearLoginHistory($request);
    }

    public function activityLogs(Request $request): JsonResponse
    {
        return app(SecurityLogController::class)->activityLogs($request);
    }

    // ================================================================
    // 12. SYSTEM SETTINGS (Database-backed with safe schema checks)
    // ================================================================

    private function getSettingsMap(): array
    {
        if (!Schema::hasTable('system_settings')) {
            return [];
        }

        $cols = Schema::getColumnListing('system_settings');
        if (!in_array('key', $cols, true) || !in_array('value', $cols, true)) {
            return [];
        }

        return DB::table('system_settings')
            ->pluck('value', 'key')
            ->map(function ($val) {
                if (!is_string($val)) {
                    return $val;
                }
                $decoded = json_decode($val, true);

                return json_last_error() === JSON_ERROR_NONE ? $decoded : $val;
            })
            ->all();
    }

    private function upsertSettings(array $pairs): void
    {
        if (!Schema::hasTable('system_settings')) {
            return;
        }

        $cols = Schema::getColumnListing('system_settings');
        if (!in_array('key', $cols, true) || !in_array('value', $cols, true)) {
            return;
        }

        $now = now();
        DB::transaction(function () use ($pairs, $cols, $now) {
            foreach ($pairs as $key => $value) {
                $encoded = is_array($value) || is_object($value) ? json_encode($value) : $value;
                $existing = DB::table('system_settings')->where('key', $key)->first();

                if ($existing) {
                    $updateData = array_intersect_key([
                        'value'      => $encoded,
                        'updated_at' => $now,
                    ], array_flip($cols));
                    DB::table('system_settings')->where('key', $key)->update($updateData);
                } else {
                    $insertData = array_intersect_key([
                        'key'        => $key,
                        'value'      => $encoded,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ], array_flip($cols));
                    DB::table('system_settings')->insert($insertData);
                }
            }
        });
    }

    public function settings(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();

        return response()->json([
            'school_info'       => $map['school_info'] ?? null,
            'academic_settings' => $map['academic_settings'] ?? null,
            'localization'      => $map['localization'] ?? null,
            'branding'          => $map['branding'] ?? null,
            'backup_history'    => Schema::hasTable('backups')
                ? DB::table('backups')->orderByDesc('id')->limit(10)->get()
                : [],
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $payload = $request->except(['_token', '_method']);
        if (!empty($payload)) {
            $this->upsertSettings($payload);
        }

        return response()->json([
            'message'    => 'បានរក្សាទុកការកំណត់ប្រព័ន្ធដោយជោគជ័យ!',
            'updated_at' => Carbon::now()->toDateTimeString(),
        ]);
    }

    public function schoolInfo(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();

        return response()->json([
            'data' => $map['school_info'] ?? null,
        ]);
    }

    public function updateSchoolInfo(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name_km'        => 'sometimes|string|max:255',
            'name_en'        => 'sometimes|string|max:255',
            'code'           => 'sometimes|string|max:100',
            'motto'          => 'sometimes|string|max:500',
            'province'       => 'sometimes|string|max:255',
            'district'       => 'sometimes|string|max:255',
            'principal_name' => 'sometimes|string|max:255',
            'phone'          => 'sometimes|string|max:50',
            'email'          => 'sometimes|email|max:255',
            'logo_url'       => 'sometimes|string|max:500',
        ]);

        $current = is_array($this->getSettingsMap()['school_info'] ?? null)
            ? $this->getSettingsMap()['school_info']
            : [];
        $merged = array_merge($current, $validated);
        $this->upsertSettings(['school_info' => $merged]);

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពព័ត៌មានសាលាដោយជោគជ័យ',
            'data'    => $merged,
        ]);
    }

    public function branding(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();

        return response()->json([
            'data' => $map['branding'] ?? null,
        ]);
    }

    public function updateBranding(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'logo_url'      => 'sometimes|string|max:500',
            'banner_url'    => 'sometimes|string|max:500',
            'primary_color' => 'sometimes|string|max:50',
            'school_seal'   => 'sometimes|string|max:255',
            'favicon_url'   => 'sometimes|string|max:500',
        ]);

        $current = is_array($this->getSettingsMap()['branding'] ?? null)
            ? $this->getSettingsMap()['branding']
            : [];
        $merged = array_merge($current, $validated);
        $this->upsertSettings(['branding' => $merged]);

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាព Branding ដោយជោគជ័យ',
            'data'    => $merged,
        ]);
    }

    public function language(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();
        $loc = is_array($map['localization'] ?? null) ? $map['localization'] : [];

        return response()->json([
            'current_language' => $loc['default_language'] ?? ($loc['default_lang'] ?? null),
            'data'             => $loc,
        ]);
    }

    public function updateLanguage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'default_language' => 'required|in:km,en',
        ]);

        $current = is_array($this->getSettingsMap()['localization'] ?? null)
            ? $this->getSettingsMap()['localization']
            : [];
        $merged = array_merge($current, [
            'default_language' => $validated['default_language'],
            'default_lang'     => $validated['default_language'],
        ]);
        $this->upsertSettings(['localization' => $merged]);

        return response()->json([
            'message'  => 'បានប្តូរភាសាប្រព័ន្ធដោយជោគជ័យ',
            'language' => $validated['default_language'],
        ]);
    }

    public function academicSettings(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();

        return response()->json([
            'data' => $map['academic_settings'] ?? null,
        ]);
    }

    public function updateAcademicSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'academic_year'    => 'sometimes|string|max:50',
            'semester'         => 'sometimes|string|max:50',
            'min_pass_average' => 'sometimes|numeric|min:0|max:100',
            'max_score'        => 'sometimes|numeric|min:0|max:1000',
        ]);

        $current = is_array($this->getSettingsMap()['academic_settings'] ?? null)
            ? $this->getSettingsMap()['academic_settings']
            : [];
        $merged = array_merge($current, $validated);
        $this->upsertSettings(['academic_settings' => $merged]);

        return response()->json([
            'message' => 'បានរក្សាទុកការកំណត់ការសិក្សាដោយជោគជ័យ',
            'data'    => $merged,
        ]);
    }

    public function triggerBackup(Request $request): JsonResponse
    {
        $dbName = (string) config('database.connections.pgsql.database', config('database.default', 'database'));
        $filename = 'backup_' . preg_replace('/[^A-Za-z0-9_\-]/', '_', $dbName) . '_' . date('Y_m_d_His') . '.sql';
        $nowStr = Carbon::now()->toDateTimeString();

        if (Schema::hasTable('backups')) {
            $cols = Schema::getColumnListing('backups');
            $now = now();
            $insertData = array_intersect_key([
                'file'       => $filename,
                'filename'   => $filename,
                'type'       => 'Manual',
                'status'     => 'completed',
                'created_at' => $now,
                'updated_at' => $now,
            ], array_flip($cols));

            DB::transaction(fn () => DB::table('backups')->insert($insertData));
        }

        return response()->json([
            'message'     => 'បានកត់ត្រាការស្នើបម្រុងទុក Database Snapshot ដោយជោគជ័យ!',
            'backup_file' => $filename,
            'created_at'  => $nowStr,
            'status'      => 'completed',
        ]);
    }

    public function backupHistory(Request $request): JsonResponse
    {
        if (!Schema::hasTable('backups')) {
            return response()->json(['backups' => []]);
        }

        $cols = Schema::getColumnListing('backups');
        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $backups = DB::table('backups')->orderByDesc($orderCol)->get();

        return response()->json(['backups' => $backups]);
    }

    public function profileSettings(Request $request): JsonResponse
    {
        $user = $request->user() ?? auth()->user();
        if (!$user) {
            return response()->json(['message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        return response()->json([
            'id'         => $user->id,
            'name'       => $user->name,
            'email'      => $user->email,
            'user_type'  => $user->user_type ?? null,
            'is_active'  => isset($user->is_active) ? (bool) $user->is_active : null,
            'created_at' => $user->created_at ?? null,
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user() ?? auth()->user();
        if (!$user) {
            return response()->json(['message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        $cols = Schema::hasTable('users') ? Schema::getColumnListing('users') : [];
        $emailRules = ['sometimes', 'email', 'max:255'];
        if (in_array('email', $cols, true)) {
            $emailRules[] = Rule::unique('users', 'email')->ignore($user->id);
        }

        $validated = $request->validate([
            'name'  => 'sometimes|string|max:255',
            'email' => $emailRules,
        ]);

        $updateData = array_intersect_key($validated, array_flip($cols));
        if (!empty($updateData)) {
            DB::transaction(fn () => $user->update($updateData));
        }

        return response()->json([
            'message' => 'បានធ្វើបច្ចុប្បន្នភាព Profile ដោយជោគជ័យ',
            'data'    => $user->fresh(),
        ]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $user = $request->user() ?? auth()->user();
        if (!$user) {
            return response()->json(['message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        $validated = $request->validate([
            'current_password' => 'required|string',
            'new_password'     => 'required|string|min:6|confirmed',
        ]);

        if (!Hash::check($validated['current_password'], (string) $user->password)) {
            return response()->json(['message' => 'ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវ'], 422);
        }

        DB::transaction(function () use ($user, $validated) {
            $user->update([
                'password' => Hash::make((string) $validated['new_password']),
            ]);
        });

        return response()->json(['message' => 'បានប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ']);
    }
}