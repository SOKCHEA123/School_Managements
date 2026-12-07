import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FileSpreadsheet, FileText, Plus, SlidersHorizontal } from 'lucide-react';
import { academicService } from '../../../../services';
import GradingFilterToolbar from '../components/ui/GradingFilterToolbar';
import GradingStats from '../components/ui/GradingStats';
import GradingTable from '../components/tables/GradingTable';
import GradingFormModal from '../modals/GradingFormModal';
import { INITIAL_RULES } from '../shared/constants/grading.constants';
import { filterGradingRules, validateRulePayload } from '../utils/gradingRules';
import { exportGradingRulesToExcel, exportGradingRulesToPdf } from '../utils/gradingExport';

const GradingOption = ({ items, onCreate, onUpdate, onDelete }) => {
  const { t } = useTranslation();

  const [localRules, setLocalRules] = useState(INITIAL_RULES);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);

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

  const filteredRules = useMemo(
    () => filterGradingRules(rulesList, searchTerm, selectedGroup),
    [rulesList, searchTerm, selectedGroup]
  );
  const pageCount = itemsPerPage === Infinity
    ? 1
    : Math.max(1, Math.ceil(filteredRules.length / itemsPerPage));
  const activePage = Math.min(currentPage, pageCount);
  const pageRules = itemsPerPage === Infinity
    ? filteredRules
    : filteredRules.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);
  const rangeStart = filteredRules.length === 0
    ? 0
    : (activePage - 1) * (itemsPerPage === Infinity ? filteredRules.length : itemsPerPage) + 1;
  const rangeEnd = Math.min(
    itemsPerPage === Infinity ? filteredRules.length : activePage * itemsPerPage,
    filteredRules.length
  );

  const handleOpenAdd = () => {
    setEditingRule(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (rule) => {
    setEditingRule(rule);
    setIsFormOpen(true);
  };

  const handleSaveRule = async (payload) => {
    const validationError = validateRulePayload(payload, rulesList, t);
    if (validationError) {
      throw new Error(validationError);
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

  const handleExportPdf = () => {
    if (!exportGradingRulesToPdf(filteredRules, t)) {
      setLoadError(t('academic.grading.popup_error', 'សូមអនុញ្ញាត Pop-up ដើម្បីបង្កើត PDF។'));
    }
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-fuchsia-500/25 bg-fuchsia-500/15 p-2.5 text-fuchsia-300">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-100">
              {t('sidebar.academic.grading', 'និទ្ទេស & ការវាយតម្លៃ')}
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            {t(
              'academic.grading.subtitle',
              'កំណត់លក្ខខណ្ឌនិទ្ទេស A–F ជួរពិន្ទុ/មធ្យមភាគ និងពិន្ទុ GPA សម្រាប់សិស្ស'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportGradingRulesToExcel(filteredRules, t)}
            disabled={filteredRules.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-[#1e223c] px-3.5 py-2.5 text-sm font-semibold text-emerald-300 shadow-sm transition hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={filteredRules.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-[#1e223c] px-3.5 py-2.5 text-sm font-semibold text-rose-300 shadow-sm transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-fuchsia-500"
          >
            <Plus className="h-4 w-4" />
            {t('academic.grading.add_btn', 'បន្ថែមនិទ្ទេស')}
          </button>
        </div>
      </header>

      {loadError && (
        <div
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-300"
          role="alert"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setLoadError('')}
            className="shrink-0 underline"
          >
            {t('common.dismiss', 'បិទ')}
          </button>
          <button type="button" onClick={fetchRules} className="shrink-0 underline">
            {t('common.retry', 'ព្យាយាមម្ដងទៀត')}
          </button>
        </div>
      )}

      <GradingStats rules={rulesList} />

      <GradingFilterToolbar
        search={searchTerm}
        setSearch={setSearchTerm}
        selectedGroup={selectedGroup}
        setSelectedGroup={setSelectedGroup}
        filteredCount={filteredRules.length}
        totalCount={rulesList.length}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <GradingTable
        rules={pageRules}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteRule}
        loading={isLoading}
        viewMode={viewMode}
        totalCount={filteredRules.length}
        allCount={rulesList.length}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        currentPage={activePage}
        pageCount={pageCount}
        setCurrentPage={setCurrentPage}
      />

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