import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, X, SlidersHorizontal } from 'lucide-react';
import { academicService } from '../../../services';
import GradingTable from './GradingTable';
import GradingFormModal from './GradingFormModal';

const INITIAL_RULES = [
  {
    id: 'grd-1',
    grade: 'A',
    label_km: 'ល្អប្រសើរ (និទ្ទេស A)',
    min_score: 85,
    max_score: 100,
    gpa_point: 4.0,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-2',
    grade: 'B',
    label_km: 'ល្អណាស់ (និទ្ទេស B)',
    min_score: 75,
    max_score: 84.99,
    gpa_point: 3.5,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-3',
    grade: 'C',
    label_km: 'ល្អ (និទ្ទេស C)',
    min_score: 65,
    max_score: 74.99,
    gpa_point: 3.0,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-4',
    grade: 'D',
    label_km: 'ល្អបង្គួរ (និទ្ទេស D)',
    min_score: 55,
    max_score: 64.99,
    gpa_point: 2.5,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-5',
    grade: 'E',
    label_km: 'មធ្យម (និទ្ទេស E)',
    min_score: 50,
    max_score: 54.99,
    gpa_point: 2.0,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-6',
    grade: 'F',
    label_km: 'មិនជាប់ / ត្រូវកែលម្អ',
    min_score: 0,
    max_score: 49.99,
    gpa_point: 0.0,
    level_group: 'all',
    is_active: true,
  },
];

const GROUP_FILTERS = [
  { id: 'all', label: 'គ្រប់កម្រិត' },
  { id: 'lower_secondary', label: 'បឋមភូមិ (៧–៩)' },
  { id: 'upper_secondary', label: 'ទុតិយភូមិ (១០–១២)' },
  { id: 'diploma', label: 'ឌីប្លូម' },
];

const GradingOption = ({ items, onCreate, onUpdate, onDelete }) => {
  const { t } = useTranslation();

  const [localRules, setLocalRules] = useState(INITIAL_RULES);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);

  const rulesList = Array.isArray(items) ? items : localRules;

  const fetchRules = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await academicService.getGradingRules();
      const rules = Array.isArray(response) ? response : response?.data;
      setLocalRules(Array.isArray(rules) ? rules : []);
    } catch {
      setLoadError(t('academic.grading.load_error', 'មិនអាចទាញយកលក្ខខណ្ឌនិទ្ទេសបានទេ។'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const filteredRules = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rulesList.filter((rule) => {
      const matchesGroup =
        selectedGroup === 'all' ||
        rule.level_group === selectedGroup ||
        rule.level_group === 'all';
      const matchesQuery =
        !q ||
        (rule.grade || '').toLowerCase().includes(q) ||
        (rule.label_km || rule.label || '').toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [rulesList, searchTerm, selectedGroup]);

  const handleOpenAdd = () => {
    setEditingRule(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (rule) => {
    setEditingRule(rule);
    setIsFormOpen(true);
  };

  const handleSaveRule = async (payload) => {
    const minScore = Number(payload.min_score);
    const maxScore = Number(payload.max_score);
    const gpaPoint = Number(payload.gpa_point);
    if (
      !Number.isFinite(minScore) ||
      !Number.isFinite(maxScore) ||
      minScore < 0 ||
      maxScore > 100 ||
      minScore > maxScore
    ) {
      throw new Error(
        t('academic.grading.validation_range', 'ពិន្ទុត្រូវស្ថិតនៅចន្លោះ 0 ដល់ 100 ហើយពិន្ទុអប្បបរមាត្រូវតិចជាងពិន្ទុអតិបរមា។')
      );
    }
    if (!Number.isFinite(gpaPoint) || gpaPoint < 0 || gpaPoint > 4) {
      throw new Error(
        t('academic.grading.validation_gpa', 'ពិន្ទុ GPA ត្រូវស្ថិតនៅចន្លោះ 0 ដល់ 4។')
      );
    }

    const rulesToCheck = rulesList.filter((rule) => rule.id !== payload.id);
    const overlaps = rulesToCheck.some((rule) => {
      const sameGroup = rule.level_group === payload.level_group;
      const sameGrade =
        (rule.grade || '').toUpperCase() === payload.grade.toUpperCase();
      const overlappingRange =
        minScore <= Number(rule.max_score) &&
        maxScore >= Number(rule.min_score);
      return sameGroup && (sameGrade || overlappingRange);
    });
    if (overlaps) {
      throw new Error(
        t('academic.grading.validation_overlap', 'និទ្ទេស ឬជួរពិន្ទុនេះជាន់គ្នានឹងលក្ខខណ្ឌដែលមានរួចហើយក្នុងកម្រិតដូចគ្នា។')
      );
    }

    if (payload.id) {
      if (onUpdate) {
        await onUpdate(payload.id, payload);
      } else {
        await academicService.updateGradingRule(payload.id, payload);
        await fetchRules();
      }
    } else if (onCreate) {
      await onCreate(payload);
    } else {
      await academicService.createGradingRule(payload);
      await fetchRules();
    }
  };

  const handleDeleteRule = async (rule) => {
    const confirmed = window.confirm(
      t(
        'academic.grading.confirm_delete',
        `តើអ្នកពិតជាចង់លុបនិទ្ទេស «${rule.grade} - ${rule.label_km || ''}» មែនទេ?`
      )
    );
    if (!confirmed) return;

    if (onDelete) {
      await onDelete(rule.id);
    } else {
      try {
        await academicService.deleteGradingRule(rule.id);
        setLocalRules((currentRules) => currentRules.filter((item) => item.id !== rule.id));
      } catch {
        setLoadError(t('academic.grading.delete_error', 'មិនអាចលុបលក្ខខណ្ឌនិទ្ទេសបានទេ។'));
      }
    }
  };

  return (
    <div className="space-y-5 font-khmer">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#2d3357] bg-[#1e223c] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300 ring-1 ring-fuchsia-400/25">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              {t('sidebar.academic.grading', 'និទ្ទេស & ការវាយតម្លៃ')}
            </h2>
            <p className="text-xs text-slate-400">
              {t(
                'academic.grading.subtitle',
                'កំណត់លក្ខខណ្ឌនិទ្ទេស A–F ជួរពិន្ទុ/មធ្យមភាគ និងពិន្ទុ GPA សម្រាប់សិស្ស'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-fuchsia-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-fuchsia-500 cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t('academic.grading.add_btn', 'បន្ថែមនិទ្ទេស')}</span>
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
              'academic.grading.search_placeholder',
              'ស្វែងរកនិទ្ទេស ឬការវាយតម្លៃ...'
            )}
            className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] py-2 pl-9 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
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
          {GROUP_FILTERS.map((grp) => {
            const active = selectedGroup === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => setSelectedGroup(grp.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-fuchsia-600 text-white shadow-xs'
                    : 'bg-[#252a4a] text-slate-300 hover:bg-[#2d3357] hover:text-white'
                }`}
              >
                {grp.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      {loadError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300" role="alert">
          {loadError}
          <button type="button" onClick={fetchRules} className="ml-3 font-semibold underline cursor-pointer">
            {t('common.retry', 'ព្យាយាមម្ដងទៀត')}
          </button>
        </div>
      )}
      {isLoading ? (
        <div className="rounded-xl border border-[#2d3357] bg-[#1e223c] p-10 text-center text-sm text-slate-400">
          {t('common.loading', 'កំពុងទាញយក...')}
        </div>
      ) : (
        <GradingTable
          rules={filteredRules}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteRule}
        />
      )}

      {/* Create / Edit Modal */}
      <GradingFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRule(null);
        }}
        onSubmit={handleSaveRule}
        initialData={editingRule}
      />
    </div>
  );
};

export default GradingOption;
