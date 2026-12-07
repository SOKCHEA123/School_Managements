import React from 'react';

// 👇 ហៅរូបភាពទាំង៤ ដែលអ្នកបាន Save ទុកក្នុង Folder "picture"
// ចំណាំ៖ ប្រសិនបើ Folder "picture" នៅខាងក្រៅ Folder "border" សូមកែទៅជា '../picture/...' វិញ
import frame1 from './picture/ស៊ុមទី១.png';
import frame2 from './picture/ស៊ុមទី២.png';
import frame3 from './picture/ស៊ុមទី៣.png';
import frame4 from './picture/ស៊ុមទី៤.png';

// បង្កើត Component ធម្មតាមួយដើម្បីបង្ហាញរូបភាព
const ImageBorder = ({ src }) => (
  <img 
    src={src} 
    alt="Certificate Border" 
    className="absolute inset-0 w-full h-full object-fill z-0 pointer-events-none" 
  />
);

// ==========================================
// បង្កើត Component សម្រាប់ស៊ុមនីមួយៗ
// ==========================================
export const BorderGold = () => <ImageBorder src={frame1} />;
export const BorderPink = () => <ImageBorder src={frame2} />;
export const BorderGreen = () => <ImageBorder src={frame3} />;
export const BorderBrown = () => <ImageBorder src={frame4} />;

// បើអ្នកមានស៊ុមទី៥ និងទី៦ អ្នកអាចបន្ថែមនៅទីនេះ
// import frame5 from './picture/ស៊ុមទី៥.png';
// export const BorderRed = () => <ImageBorder src={frame5} />;

// ==========================================
// បញ្ជីសម្រាប់យកទៅប្រើក្នុង Dropdown
// ==========================================
export const BORDER_OPTIONS = [
  { id: 'gold', name: '១. ក្បាច់មាសអង្គរ', component: BorderGold, color: 'border-amber-500 bg-amber-100' },
  { id: 'pink', name: '២. ក្បាច់ផ្កាឈូក', component: BorderPink, color: 'border-rose-400 bg-rose-50' },
  { id: 'green', name: '៣. ស៊ុមមាសបៃតង', component: BorderGreen, color: 'border-yellow-500 bg-green-50' },
  { id: 'brown', name: '៤. ស៊ុមពណ៌ត្នោត', component: BorderBrown, color: 'border-[#78350f] bg-[#fdf8f5]' },
  // { id: 'red', name: '៥. ក្បាច់ក្រហមឆ្នូត', component: BorderRed, color: 'border-red-700 bg-red-50' },
];