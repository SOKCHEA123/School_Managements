<?php

namespace App\Services\People;

use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class StudentPhotoService
{
    public function __construct(
        private readonly string $disk = 'public',
        private readonly string $directory = 'students/photos'
    ) {}

    public function store(UploadedFile|Request|null $fileOrRequest, ?string $oldPath = null, string $fieldName = 'photo'): ?string
    {
        $file = $this->resolveUploadedFile($fileOrRequest, $fieldName);

        if (!$file) {
            return $oldPath;
        }

        if ($oldPath) {
            $this->delete($oldPath);
        }

        $filename = Str::uuid() . '.' . ($file->getClientOriginalExtension() ?: 'jpg');

        return $file->storeAs($this->directory, $filename, $this->disk);
    }

    public function upload(UploadedFile|Request|null $fileOrRequest, ?string $oldPath = null, string $fieldName = 'photo'): ?string
    {
        return $this->store($fileOrRequest, $oldPath, $fieldName);
    }

    public function delete(?string $path): bool
    {
        if (!$path) {
            return false;
        }

        if (Storage::disk($this->disk)->exists($path)) {
            return Storage::disk($this->disk)->delete($path);
        }

        return false;
    }

    private function resolveUploadedFile(UploadedFile|Request|null $fileOrRequest, string $fieldName): ?UploadedFile
    {
        if ($fileOrRequest instanceof UploadedFile) {
            return $fileOrRequest;
        }

        if ($fileOrRequest instanceof Request) {
            foreach ([$fieldName, 'photo', 'avatar', 'image', 'student_photo'] as $key) {
                if ($fileOrRequest->hasFile($key) && $fileOrRequest->file($key) instanceof UploadedFile) {
                    return $fileOrRequest->file($key);
                }
            }
        }

        return null;
    }
}
