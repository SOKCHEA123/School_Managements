import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, X, Layers, AlertTriangle } from 'lucide-react';
import ClassTable from './ClassTable';
import ClassFormModal from './ClassFormModal';
import ClassStudentsModal from './ClassStudentsModal';

const INITIAL_CLASSES = [
  {
    id: 'cls-1',
    code: 'G7-A',
    name: 'ថ្នាក់ទី៧ ក (7A)',
    gradeLevel: 'ថ្នាក់ទី៧',
    academicYear: '2026-2027',
    classroom: 'បន្ទប់ ១០១',
    homeroomTeacher: 'អ្នកគ្រូ ចាន់ ដារ៉ា',
    shift: 'វេនព្រឹក',
    capacity: 45,
    students: [
      { id: 'STU-001', name: 'សុខ ចាន់ឌី (Sok Chandy)', gender: 'ស្រី' },
    ],
  },
  {
    id: 'cls-2',
    code: 'G9-B',
    name: 'ថ្នាក់ទី៩ ខ (9B)',
    gradeLevel: 'ថ្នាក់ទី៩',
    academicYear: '2026-2027',
    classroom: 'បន្ទប់ ២០៣',
    homeroomTeacher: 'លោកគ្រូ លី សំណាង',
    shift: 'វេនព្រឹក',
    capacity: 45,
    students: [
      { id: 'STU-003', name: 'តេង សុវណ្ណ (Teng Sovann)', gender: 'ប្រុស' },
    ],
  },
  {
    id: 'cls-3',
    code: 'G12-A',
    name: 'ថ្នាក់ទី១២ ក (12A)',
    gradeLevel: 'ថ្នាក់ទី១២',
    academicYear: '2026-2027',
    classroom: 'បន្ទប់ ៣០១',
    homeroomTeacher: 'លោកគ្រូ សុខ វិបុល',
    shift: 'ពេញម៉ោង',
    capacity: 40,
    students: [
      { id: 'STU-004', name: 'ម៉ៅ សុខជា (Mao Sokchea)', gender: 'ប្រុស' },
    ],
  },
];

const GRADE_FILTERS = [
  'all',
  'ថ្នាក់ទី៧',
  'ថ្នាក់ទី៨',
  'ថ្នាក់ទី៩',
  'ថ្នាក់ទី១០',
  'ថ្នាក់ទី១១',
  'ថ្នាក់ទី១២',
];

const ClassesOption = () => {
  const { t } = useTranslation();

  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);

  const [studentsModalClassId, setStudentsModalClassId] = useState(null);
  
  // 👇 បន្ថែម State សម្រាប់រក្សាទុកថ្នាក់ដែលចង់លុប
  const [classToDelete, setClassToDelete] = useState(null);

  const filteredClasses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return classes.filter((item) => {
      const matchesGrade =
        selectedGrade === 'all' || item.gradeLevel === selectedGrade;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        (item.homeroomTeacher || '').toLowerCase().includes(q) ||
        (item.classroom || '').toLowerCase().includes(q);
      return matchesGrade && matchesQuery;
    });
  }, [classes, searchTerm, selectedGrade]);

  const activeStudentsClass = useMemo(
    () => classes.find((c) => c.id === studentsModalClassId) || null,
    [classes, studentsModalClassId]
  );

  const handleOpenAdd = () => {
    setEditingClass(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (classItem) => {
    setEditingClass(classItem);
    setIsFormOpen(true);
  };

  const handleSaveClass = (payload) => {
    if (payload.id) {
      setClasses((prev) =>
        prev.map((item) => (item.id === payload.id ? { ...item, ...payload } : item))
      );
    } else {
      const newClass = {
        ...payload,
        id: `cls-${Date.now()}`,
        students: [],
      };
      setClasses((prev) => [newClass, ...prev]);
    }
  };

  // 👇 ប្តូរ Function នេះ ដើម្បីបើក Modal ជំនួសឱ្យ window.confirm
  const handleDeleteClass = (classItem) => {
    setClassToDelete(classItem);
  };

  // 👇 Function សម្រាប់ធ្វើការលុបពិតប្រាកដ នៅពេលចុច "លុបចោល" នៅក្នុង Modal
  const executeDeleteClass = () => {
    if (classToDelete) {
      setClasses((prev) => prev.filter((item) => item.id !== classToDelete.id));
      setClassToDelete(null); // បិទ Modal
    }
  };

  const handleUpdateStudents = (classId, updatedStudents) => {
    setClasses((prev) =>
      prev.map((item) =>
        item.id === classId ? { ...item, students: updatedStudents } : item
      )
    );
  };

  return (
    <div className="space-y-5 bg-slate-50 font-khmer">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {t('sidebar.academic.classes', 'ថ្នាក់រៀន / ក្រុមថ្នាក់')}
            </h2>
            <p className="text-xs text-slate-500">
              {t(
                'academic.classes.subtitle',
                'គ្រប់គ្រងក្រុមថ្នាក់ គ្រូប្រចាំថ្នាក់ បន្ទប់រៀន និងបញ្ជីសិស្សតាមកម្រិតថ្នាក់'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{t('academic.classes.add_btn', 'បន្ថែមថ្នាក់រៀន')}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t(
              'academic.classes.search_placeholder',
              'ស្វែងរកឈ្មោះថ្នាក់, កូដ, ឬគ្រូ...'
            )}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-xs text-slate-800 placeholder:text-slate-400 transition-colors duration-150 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {GRADE_FILTERS.map((grade) => {
            const active = selectedGrade === grade;
            return (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {grade === 'all'
                  ? t('academic.classes.all_grades', 'គ្រប់ថ្នាក់')
                  : grade}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <ClassTable
        classes={filteredClasses}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteClass}
        onManageStudents={(item) => setStudentsModalClassId(item.id)}
      />

      {/* Create / Edit Modal */}
      <ClassFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingClass(null);
        }}
        onSubmit={handleSaveClass}
        initialData={editingClass}
      />

      {/* Students Assignment Modal */}
      <ClassStudentsModal
        isOpen={Boolean(activeStudentsClass)}
        onClose={() => setStudentsModalClassId(null)}
        classItem={activeStudentsClass}
        onUpdateStudents={handleUpdateStudents}
      />

      {/* 👇 បន្ថែម Custom Delete Modal នៅទីនេះ */}
      {classToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm font-khmer"
          onClick={() => setClassToDelete(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 bg-red-50/50 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 ring-1 ring-inset ring-red-200">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {t('academic.classes.delete_title', 'លុបថ្នាក់រៀន')}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setClassToDelete(null)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/50 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-4">
              <p className="text-[13px] leading-relaxed text-slate-600">
                {t('academic.classes.confirm_delete_msg', 'តើអ្នកពិតជាចង់លុបថ្នាក់')}{' '}
                <span className="font-bold text-slate-900">«{classToDelete.name}»</span>{' '}
                {t('academic.classes.confirm_delete_warning', 'មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានទេ។')}
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setClassToDelete(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400/30 cursor-pointer"
              >
                {t('common.cancel', 'បោះបង់')}
              </button>
              <button
                type="button"
                onClick={executeDeleteClass}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:ring-offset-2 cursor-pointer"
              >
                {t('common.delete', 'លុបចោល')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassesOption;