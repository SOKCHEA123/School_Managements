import React, { useState } from 'react';
import API from '../../../services/api';

// ==========================================
// Student Avatar Component (with fallback)
// ==========================================

const getStudentPhotoUrl = (photo) => {
  if (!photo || typeof photo !== 'string') return null;
  if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;

  try {
    const apiOrigin = new URL(API.defaults.baseURL, window.location.origin).origin;
    return `${apiOrigin}/${photo.replace(/^\/+/, '')}`;
  } catch {
    return photo.startsWith('/') ? photo : `/storage/${photo}`;
  }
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

  // Try API fields first, then per-code file convention
  const apiPhoto =
    student.photo ||
    student.avatar ||
    student.profile_image ||
    student.image ||
    student.photo_url ||
    student.profile_picture ||
    student.user?.avatar ||
    student.user?.photo ||
    student.user?.profile_image;
  const code = student.student_code || student.code;
  const filePhoto = code ? `/images/students/${code}.jpg` : null;
  const normalizedPhoto = getStudentPhotoUrl(apiPhoto);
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
