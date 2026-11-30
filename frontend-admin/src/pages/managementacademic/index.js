import React from 'react';
import { useSearchParams } from 'react-router-dom';
import AcademicYearsOption from './AcademicYears/AcademicYearsOption';
import ClassroomsOption from './Classrooms/ClassroomsOption';
import ClassesOption from './Class.Section/ClassesOption';
import GradeLevelsOption from './GradeLevels/GradeLevelsOption';
import GradingOption from './Grading/GradingOption';
import SectionsOption from './Sections/SectionsOption';
import SemestersOption from './Semesters/SemestersOption';
import SubjectsOption from './Subjects/SubjectsOption';

const OPTIONS = {
  'academic-years': AcademicYearsOption,
  semesters: SemestersOption,
  'grade-levels': GradeLevelsOption,
  classes: ClassesOption,
  classrooms: ClassroomsOption,
  subjects: SubjectsOption,
  grading: GradingOption,
  sections: SectionsOption,
};

export function AcademicOptionsPage() {
  const [searchParams] = useSearchParams();
  const Option = OPTIONS[searchParams.get('tab')] || ClassroomsOption;

  return (
    <div className="min-h-full space-y-6 bg-slate-50/50 p-4 transition-colors duration-200 md:p-6">
      <Option />
    </div>
  );
}

export { default as ClassroomsOption } from './Classrooms/ClassroomsOption';
export { default as SubjectsOption } from './Subjects/SubjectsOption';
export { default as AcademicYearsOption } from './AcademicYears/AcademicYearsOption';
export { default as SectionsOption } from './Sections/SectionsOption';
export { default as ClassesOption } from './Class.Section/ClassesOption';
export { default as GradingOption } from './Grading/GradingOption';
export { default as GradeLevelsOption } from './GradeLevels/GradeLevelsOption';
export { default as SemestersOption } from './Semesters/SemestersOption';
