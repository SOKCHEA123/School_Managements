import React, { useState, useEffect } from 'react';
import API from '../../../../services/api';

// ==========================================
// Student Avatar Component (with fallback)
// ==========================================

const getApiOrigin = () => {
  try {
    const base = API?.defaults?.baseURL || import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
    return new URL(base, window.location.origin).origin;
  } catch {
    return 'http://127.0.0.1:8000';
  }
};

const getStudentPhotoUrl = (photo, cacheKey = '') => {
  if (!photo || typeof photo !== 'string') return null;

  const trimmed = photo.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  const apiOrigin = getApiOrigin();
  const cleanPath = trimmed.replace(/^\/+/, '');

  // បើ path ជា /images/... ឬ images/... កុំបន្ថែម /storage/
  const fullPath = cleanPath.startsWith('images/')
    ? `${apiOrigin}/${cleanPath}`
    : `${apiOrigin}/storage/${cleanPath.replace(/^storage\//i, '')}`;

  const separator = fullPath.includes('?') ? '&' : '?';
  return cacheKey ? `${fullPath}${separator}v=${encodeURIComponent(cacheKey)}` : fullPath;
};

const StudentAvatar = ({ student, nameKm, size = 'md' }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };
  const cls = sizeMap[size] || sizeMap.md;

  const apiPhoto =
    student?.photo ||
    student?.avatar ||
    student?.profile_image ||
    student?.image ||
    student?.photo_url ||
    student?.profile_picture ||
    student?.user?.avatar ||
    student?.user?.photo ||
    student?.user?.profile_image;

  const cacheKey = student?.updated_at || '';
  const normalizedPhoto = getStudentPhotoUrl(apiPhoto, cacheKey);

  const code = student?.student_code || student?.code;
  const filePhoto = code ? `/images/students/${code}.jpg` : null;

  useEffect(() => {
    setFailedSrc(null);
  }, [normalizedPhoto, filePhoto]);

  const src =
    normalizedPhoto && failedSrc !== normalizedPhoto
      ? normalizedPhoto
      : filePhoto && failedSrc !== filePhoto
        ? filePhoto
        : null;

  const initials = (nameKm || '?').trim().charAt(0).toUpperCase();

  return (
    <div
      className={`${cls} rounded-full overflow-hidden shrink-0 ring-2 ring-white dark:ring-slate-700 shadow-sm bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center`}
    >
      {src ? (
        <img
          src={src}
          alt={nameKm}
          className="w-full h-full object-cover"
          onError={() => setFailedSrc(src)}
          loading="lazy"
        />
      ) : (
        <span className="text-white font-bold">{initials}</span>
      )}
    </div>
  );
};

export { getStudentPhotoUrl };
export default StudentAvatar;