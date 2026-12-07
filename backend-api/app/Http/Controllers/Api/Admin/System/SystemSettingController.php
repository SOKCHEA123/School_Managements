<?php

namespace App\Http\Controllers\Api\Admin\System;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class SystemSettingController extends Controller
{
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

        $backups = [];
        if (Schema::hasTable('backups')) {
            $bCols = Schema::getColumnListing('backups');
            $orderCol = in_array('id', $bCols, true) ? 'id' : $bCols[0];
            $backups = DB::table('backups')->orderByDesc($orderCol)->limit(10)->get();
        }

        return response()->json([
            'success'           => true,
            'school_info'       => $map['school_info'] ?? null,
            'academic_settings' => $map['academic_settings'] ?? null,
            'localization'      => $map['localization'] ?? null,
            'branding'          => $map['branding'] ?? null,
            'backup_history'    => $backups,
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $payload = $request->except(['_token', '_method']);
        if (!empty($payload)) {
            $this->upsertSettings($payload);
        }

        return response()->json([
            'success'    => true,
            'message'    => 'បានរក្សាទុកការកំណត់ប្រព័ន្ធដោយជោគជ័យ!',
            'updated_at' => Carbon::now()->toDateTimeString(),
        ]);
    }

    public function schoolInfo(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();

        return response()->json([
            'success' => true,
            'data'    => $map['school_info'] ?? null,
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
            'success' => true,
            'message' => 'បានធ្វើបច្ចុប្បន្នភាពព័ត៌មានសាលាដោយជោគជ័យ',
            'data'    => $merged,
        ]);
    }

    public function branding(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();

        return response()->json([
            'success' => true,
            'data'    => $map['branding'] ?? null,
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
            'success' => true,
            'message' => 'បានធ្វើបច្ចុប្បន្នភាព Branding ដោយជោគជ័យ',
            'data'    => $merged,
        ]);
    }

    public function language(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();
        $loc = is_array($map['localization'] ?? null) ? $map['localization'] : [];

        return response()->json([
            'success'          => true,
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
            'success'  => true,
            'message'  => 'បានប្តូរភាសាប្រព័ន្ធដោយជោគជ័យ',
            'language' => $validated['default_language'],
        ]);
    }

    public function academicSettings(Request $request): JsonResponse
    {
        $map = $this->getSettingsMap();

        return response()->json([
            'success' => true,
            'data'    => $map['academic_settings'] ?? null,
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
            'success' => true,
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
            'success'     => true,
            'message'     => 'បានកត់ត្រាការស្នើបម្រុងទុក Database Snapshot ដោយជោគជ័យ!',
            'backup_file' => $filename,
            'created_at'  => $nowStr,
            'status'      => 'completed',
        ]);
    }

    public function backupHistory(Request $request): JsonResponse
    {
        if (!Schema::hasTable('backups')) {
            return response()->json(['success' => true, 'backups' => []]);
        }

        $cols = Schema::getColumnListing('backups');
        $orderCol = in_array('id', $cols, true) ? 'id' : $cols[0];
        $backups = DB::table('backups')->orderByDesc($orderCol)->get();

        return response()->json([
            'success' => true,
            'backups' => $backups,
        ]);
    }

    public function profileSettings(Request $request): JsonResponse
    {
        $user = $request->user() ?? auth()->user();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        return response()->json([
            'success'    => true,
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
            return response()->json(['success' => false, 'message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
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
            'success' => true,
            'message' => 'បានធ្វើបច្ចុប្បន្នភាព Profile ដោយជោគជ័យ',
            'data'    => $user->fresh(),
        ]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $user = $request->user() ?? auth()->user();
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'មិនមានអ្នកប្រើប្រាស់ដែលបាន Login'], 401);
        }

        $validated = $request->validate([
            'current_password' => 'required|string',
            'new_password'     => 'required|string|min:6|confirmed',
        ]);

        if (!Hash::check($validated['current_password'], (string) $user->password)) {
            return response()->json(['success' => false, 'message' => 'ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវ'], 422);
        }

        DB::transaction(function () use ($user, $validated) {
            $user->update([
                'password' => Hash::make((string) $validated['new_password']),
            ]);
        });

        return response()->json(['success' => true, 'message' => 'បានប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ']);
    }
}