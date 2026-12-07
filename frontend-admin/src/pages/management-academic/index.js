import React from 'react';
import { useSearchParams } from 'react-router-dom';
import AcademicYearsOption from './AcademicYears/AcademicYearsOption';
import ClassroomsOption from './Classrooms/modals/ClassroomsOption';
import ClassesOption from './ClassSection/pages/ClassesOption';
import GradeLevelsOption from './GradeLevels/modals/GradeLevelsPage';
import GradingOption from './Grading/pages/GradingOption';
import SectionsOption from './Sections/SectionsOption';
import SemestersOption from './Semesters/SemestersOption';
import StaffOption from './Staff/StaffOption';
import SubjectsOption from './Subjects/pages/SubjectsPage';

const OPTIONS = {
  'academic-years': AcademicYearsOption,
  semesters: SemestersOption,
  'grade-levels': GradeLevelsOption,
  classes: ClassesOption,
  classrooms: ClassroomsOption,
  subjects: SubjectsOption,
  grading: GradingOption,
  sections: SectionsOption,
  staff: StaffOption,
};

export function AcademicOptionsPage() {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab');
  const Option = OPTIONS[activeTab] || ClassroomsOption;
  const pageClassName = [
    'academic-years',
    'semesters',
    'grade-levels',
    'classes',
    'classrooms',
    'subjects',
    'grading',
    'sections',
    'staff',
  ].includes(activeTab)
    ? 'min-h-full space-y-6 transition-colors duration-200'
    : 'min-h-full space-y-6 bg-slate-50/50 p-4 md:p-6 transition-colors duration-200';

  return (
    <div className={pageClassName}>
      <Option />
    </div>
  );
}

export { default as ClassroomsOption } from './Classrooms/modals/ClassroomsOption';
export { default as SubjectsOption } from './Subjects/pages/SubjectsPage';
export { default as AcademicYearsOption } from './AcademicYears/AcademicYearsOption';
export { default as SectionsOption } from './Sections/SectionsOption';
export { default as ClassesOption } from './ClassSection/pages/ClassesOption';
export { default as GradingOption } from './Grading/pages/GradingOption';
export { default as GradeLevelsOption } from './GradeLevels/modals/GradeLevelsPage';
export { default as SemestersOption } from './Semesters/SemestersOption';