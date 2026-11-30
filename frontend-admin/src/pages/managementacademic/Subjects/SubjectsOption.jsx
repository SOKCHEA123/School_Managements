import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, X, BookOpen } from 'lucide-react';
import { academicService } from '../../../services';
import SubjectTable from './SubjectTable';
import SubjectFormModal from './SubjectFormModal';

const GRADE_FILTERS = [
  { id: 'all', label: 'គ្រប់ថ្នាក់' },
  { id: 7, label: 'ថ្នាក់ទី ៧' },
  { id: 8, label: 'ថ្នាក់ទី ៨' },
  { id: 9, label: 'ថ្នាក់ទី ៩' },
  { id: 10, label: 'ថ្នាក់ទី ១០' },
  { id: 11, label: 'ថ្នាក់ទី ១១' },
  { id: 12, label: 'ថ្នាក់ទី ១២' },
];

const SubjectsOption = () => {
  const { t } = useTranslation();
  const [localSubjects, setLocalSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const fetchSubjects = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await academicService.getSubjects();
      const rows = Array.isArray(response) ? response : response?.data;
      setLocalSubjects(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setLoadError(requestError.response?.data?.message || t('academic.subjects.load_error', 'មិនអាចទាញយកមុខវិជ្ជាបានទេ។'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => { fetchSubjects(); }, [fetchSubjects]);

  const subjectsList = localSubjects;

  const filteredSubjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return subjectsList.filter((item) => {
      const matchesGrade =
        selectedGrade === 'all' ||
        Number(item.grade_level) === Number(selectedGrade) ||
        item.grade_level === 'all';
      const displayName = item.name_km || item.name || '';
      const matchesQuery =
        !q ||
        displayName.toLowerCase().includes(q) ||
        (item.name_en || '').toLowerCase().includes(q) ||
        (item.code || '').toLowerCase().includes(q);
      return matchesGrade && matchesQuery;
    });
  }, [subjectsList, searchTerm, selectedGrade]);

  const handleOpenAdd = () => {
    setEditingSubject(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (subject) => {
    setEditingSubject(subject);
    setIsFormOpen(true);
  };

  const handleSaveSubject = async (payload) => {
    if (payload.id) await academicService.updateSubject(payload.id, payload);
    else await academicService.createSubject(payload);
    await fetchSubjects();
    setIsFormOpen(false);
    setEditingSubject(null);
  };

  const handleDeleteSubject = async (subject) => {
    const label = subject.name_km || subject.name || subject.code;
    const confirmed = window.confirm(
      t(
        'academic.subjects.confirm_delete',
        `តើអ្នកពិតជាចង់លុបមុខវិជ្ជា «${label}» មែនទេ?`
      )
    );
    if (!confirmed) return;

    try {
      await academicService.deleteSubject(subject.id);
      await fetchSubjects();
    } catch (requestError) {
      setLoadError(requestError.response?.data?.message || t('academic.subjects.delete_error', 'មិនអាចលុបមុខវិជ្ជានេះបានទេ។'));
    }
  };

  return (
    <div className="space-y-5 font-khmer">
      {loadError && <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadError}<button type="button" onClick={fetchSubjects} className="ml-3 font-semibold underline cursor-pointer">{t('common.retry', 'ព្យាយាមម្ដងទៀត')}</button></div>}
      {/* Top Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#2d3357] bg-[#1e223c] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/25">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              {t('sidebar.academic.subjects', 'មុខវិជ្ជា')}
            </h2>
            <p className="text-xs text-slate-400">
              {t(
                'academic.subjects.subtitle',
                'គ្រប់គ្រងមុខវិជ្ជាបង្រៀន មេគុណពិន្ទុ និងចំនួនម៉ោងតាមកម្រិតថ្នាក់'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t('academic.subjects.add_btn', 'បន្ថែមមុខវិជ្ជា')}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#2d3357] bg-[#1e223c] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t(
              'academic.subjects.search_placeholder',
              'ស្វែងរកឈ្មោះមុខវិជ្ជា ឬកូដ...'
            )}
            className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] py-2 pl-9 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-[#2d3357] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {GRADE_FILTERS.map((grade) => {
            const active = selectedGrade === grade.id;
            return (
              <button
                key={grade.id}
                type="button"
                onClick={() => setSelectedGrade(grade.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[#252a4a] text-slate-300 hover:bg-[#2d3357] hover:text-white'
                }`}
              >
                {grade.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      {isLoading ? <div className="rounded-xl border border-[#2d3357] bg-[#1e223c] p-10 text-center text-sm text-slate-400">{t('common.loading', 'កំពុងផ្ទុក...')}</div> : <SubjectTable
        subjects={filteredSubjects}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteSubject}
      />}

      {/* Create / Edit Modal */}
      <SubjectFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingSubject(null);
        }}
        onSubmit={handleSaveSubject}
        initialData={editingSubject}
      />
    </div>
  );
};

export default SubjectsOption;
