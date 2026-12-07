// មុខងារជំនួយសម្រាប់ពិនិត្យអក្សរខ្មែរ និងប្តូរឈ្មោះបើបញ្ចូលខុស
export const getStudentNames = (student) => {
  let nameKm = student.full_name_km || student.name_kh || student.name || student.kh_name || '';
  let nameEn = student.full_name_en || student.name_en || student.en_name || '';

  const isKhmer = (text) => /[\u1780-\u17FF]/.test(text || '');

  if (isKhmer(nameEn) && !isKhmer(nameKm)) {
    const temp = nameKm;
    nameKm = nameEn;
    nameEn = temp;
  }

  return {
    nameKm: nameKm || '—',
    nameEn: nameEn || ''
  };
};

// មុខងារជំនួយសម្រាប់ទាញយក URL រូបភាពសិស្ស
export const getStudentPhoto = (student) => {
  // ពិនិត្យ fields ដែលអាចមានរូបភាព
  const photoFields = [
    student.photo,
    student.avatar,
    student.profile_image,
    student.image,
    student.photo_url,
    student.profile_picture,
    student.user?.avatar,
    student.user?.photo,
    student.user?.profile_image,
  ];

  for (const photo of photoFields) {
    if (photo && typeof photo === 'string' && photo.trim() !== '') {
      // ប្រសិនបើជា URL ពេញលេញ
      if (photo.startsWith('http://') || photo.startsWith('https://')) {
        return photo;
      }
      // ប្រសិនបើជា absolute path
      if (photo.startsWith('/')) {
        return photo;
      }
      // ប្រសិនបើជា relative path ពី storage
      return `/storage/${photo}`;
    }
  }

  // Fallback ទៅ file system តាមអត្តលេខ
  const code = student.student_code || student.code;
  if (code) {
    return `/images/students/${code}.jpg`;
  }

  return null;
};

export default getStudentNames;
