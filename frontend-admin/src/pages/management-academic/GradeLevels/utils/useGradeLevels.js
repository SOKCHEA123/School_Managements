import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createDefaultForm,
  extractSubmitErrorMessage,
  GRADE_LEVEL_RANGE,
} from '../utils/gradeLevelForm';
import { academicService } from '../../../../services';

export const useGradeLevels = () => {
  const { t } = useTranslation();
  const [gradeLevels, setGradeLevels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadGradeLevels = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await academicService.getGradeLevels();
      const records = Array.isArray(response) ? response : response?.data;
      if (!Array.isArray(records)) {
        throw new Error('Unexpected grade levels response format.');
      }
      setGradeLevels([...records].sort((a, b) => Number(a.level) - Number(b.level)));
    } catch (requestError) {
      setError(
        extractSubmitErrorMessage(
          requestError,
          t('academic.grade_levels.load_error', 'មិនអាចទាញយកកម្រិតថ្នាក់បានទេ។'),
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadGradeLevels();
  }, [loadGradeLevels]);

  const saveGradeLevel = useCallback(async (formData, editingGradeLevel) => {
    setError('');
    setMessage('');

    if (editingGradeLevel) {
      const updated = await academicService.updateGradeLevel(editingGradeLevel.id, formData);
      setGradeLevels((current) =>
        current
          .map((item) => (item.id === editingGradeLevel.id ? updated : item))
          .sort((a, b) => Number(a.level) - Number(b.level)),
      );
      setMessage(t('academic.grade_levels.updated', 'បានកែប្រែកម្រិតថ្នាក់ដោយជោគជ័យ។'));
      return;
    }

    const created = await academicService.createGradeLevel(formData);
    setGradeLevels((current) =>
      [...current, created].sort((a, b) => Number(a.level) - Number(b.level)),
    );
    setMessage(t('academic.grade_levels.created', 'បានបង្កើតកម្រិតថ្នាក់ដោយជោគជ័យ។'));
  }, [t]);

  const deleteGradeLevel = useCallback(async (gradeLevel) => {
    const confirmation = t(
      'academic.grade_levels.confirm_delete',
      `តើអ្នកចង់លុប ${gradeLevel.name_km} មែនទេ?`,
    );
    if (!window.confirm(confirmation)) return;

    setError('');
    setMessage('');
    try {
      await academicService.deleteGradeLevel(gradeLevel.id);
      setGradeLevels((current) => current.filter((item) => item.id !== gradeLevel.id));
      setMessage(t('academic.grade_levels.deleted', 'បានលុបកម្រិតថ្នាក់ដោយជោគជ័យ។'));
    } catch (requestError) {
      setError(
        extractSubmitErrorMessage(
          requestError,
          t('academic.grade_levels.delete_error', 'មិនអាចលុបកម្រិតថ្នាក់បានទេ។'),
        ),
      );
    }
  }, [t]);

  return {
    gradeLevels,
    isLoading,
    error,
    message,
    setMessage,
    saveGradeLevel,
    deleteGradeLevel,
  };
};

export const useGradeLevelForm = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  defaultLevel = 7,
  takenLevels = [],
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(() => createDefaultForm(defaultLevel));
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (!isOpen) return;

    setError('');
    setIsSubmitting(false);
    setFormData(
      initialData
        ? {
            level: Number(initialData.level),
            name_km: initialData.name_km || '',
            name_en: initialData.name_en || '',
            streams: Array.isArray(initialData.streams) ? initialData.streams : ['none'],
          }
        : createDefaultForm(defaultLevel),
    );
  }, [isOpen, initialData, defaultLevel]);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    onClose?.();
  }, [isSubmitting, onClose]);

  const availableLevels = useMemo(
    () =>
      GRADE_LEVEL_RANGE.filter(
        (level) => level === formData.level || !takenLevels.includes(level),
      ),
    [formData.level, takenLevels],
  );

  const handleLevelChange = (event) => {
    const level = Number(event.target.value);
    setFormData((current) => {
      const previousDefaults = createDefaultForm(current.level);
      const nextStreams =
        level >= 11
          ? current.streams.includes('none')
            ? ['science', 'social_science']
            : current.streams
          : ['none'];

      return {
        ...current,
        level,
        name_km:
          current.name_km === previousDefaults.name_km ? `ថ្នាក់ទី ${level}` : current.name_km,
        name_en:
          current.name_en === previousDefaults.name_en ? `Grade ${level}` : current.name_en,
        streams: nextStreams,
      };
    });
  };

  const handleStreamChange = (event) => {
    const { value, checked } = event.target;
    setFormData((current) => {
      const withoutGeneral = current.streams.filter((stream) => stream !== 'none');
      return {
        ...current,
        streams: checked
          ? [...new Set([...withoutGeneral, value])]
          : withoutGeneral.filter((stream) => stream !== value),
      };
    });
  };

  const handleFieldChange = (field) => (event) => {
    setFormData((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!formData.streams.length) {
      setError(
        t('academic.grade_levels.stream_required', 'សូមជ្រើសរើសផ្នែកសិក្សាយ៉ាងតិចមួយ។'),
      );
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit?.({
        ...formData,
        level: Number(formData.level),
        name_km: formData.name_km.trim(),
        name_en: formData.name_en.trim(),
      });
      onClose?.();
    } catch (submitError) {
      setError(
        extractSubmitErrorMessage(
          submitError,
          t('academic.grade_levels.save_error', 'មិនអាចរក្សាទុកកម្រិតថ្នាក់បានទេ។'),
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    error,
    isSubmitting,
    isEditMode,
    availableLevels,
    handleClose,
    handleLevelChange,
    handleStreamChange,
    handleFieldChange,
    handleSubmit,
  };
};