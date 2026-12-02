export const defaultClassrooms = [
  { id: 7, name: '7A', grade_level: 7, stream: 'none' }, { id: 8, name: '7B', grade_level: 7, stream: 'none' },
  { id: 9, name: '8A', grade_level: 8, stream: 'none' }, { id: 10, name: '8B', grade_level: 8, stream: 'none' },
  { id: 11, name: '9A', grade_level: 9, stream: 'none' }, { id: 12, name: '9B', grade_level: 9, stream: 'none' },
  { id: 13, name: '10A', grade_level: 10, stream: 'none' }, { id: 14, name: '10B', grade_level: 10, stream: 'none' },
  { id: 15, name: '11A', grade_level: 11, stream: 'science' }, { id: 16, name: '11B', grade_level: 11, stream: 'social_science' },
  { id: 17, name: '12A', grade_level: 12, stream: 'science' }, { id: 18, name: '12B', grade_level: 12, stream: 'social_science' },
];
export const isFemaleGender = (gender) => { const value=String(gender ?? '').trim().toLowerCase(); return value==='f'||value==='female'||value==='ស្រី'; };
export const isMaleGender = (gender) => { const value=String(gender ?? '').trim().toLowerCase(); return value==='m'||value==='male'||value==='ប្រុស'; };