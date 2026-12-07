import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';

const DeleteConfirmModal = ({ isOpen, item, onClose, onConfirm }) => {
  const { t } = useTranslation();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !item) return null;

  const handleConfirm = async () => {
    setError('');
    setIsDeleting(true);
    try {
      await onConfirm(item);
      onClose();
    } catch (err) {
      const validationMessage = Object.values(err.response?.data?.errors || {})
        .flat()
        .find(Boolean);
      setError(
        validationMessage ||
          err.response?.data?.message ||
          err.message ||
          t('academic.semesters.delete_error', 'មិនអាចលុបទិន្នន័យឆមាសបានទេ។')
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#1e293b]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <span className="rounded-xl bg-rose-50 p-2.5 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {t('academic.semesters.delete_title', 'លុបឆមាស')}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t(
                'academic.semesters.delete_confirm',
                'តើអ្នកប្រាកដជាចង់លុបឆមាសនេះមែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close', 'បិទ')}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900/60">
            <p className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              {item.code}
            </p>
            <p className="mt-0.5 font-bold text-slate-900 dark:text-white">{item.name_km}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.name_en}</p>
          </div>
          {error && (
            <div
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
              role="alert"
            >
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {t('common.cancel', 'បោះបង់')}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {t('common.delete', 'លុប')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;