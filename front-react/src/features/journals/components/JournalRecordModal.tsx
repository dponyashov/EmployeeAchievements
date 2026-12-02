import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  useCreateJournalRecordMutation,
  useUpdateJournalRecordMutation,
  type JournalMeta,
  type JournalRecord,
  type SelectOptionItem,
} from '../journalsApi';
import { validateJournalRecord } from '../utils/validateJournalRecord';
import { JournalFieldEditorRenderer } from './editors/JournalFieldEditorRenderer';
import { ErpErrorBanner } from '../../../components/ui/ErpErrorBanner';

export interface JournalRecordModalProps {
  journal: JournalMeta;
  editingRecord: JournalRecord | null;
  optionsByField: Record<string, SelectOptionItem[]>;
  isLoadingOptions: boolean;
  onClose: () => void;
}

const getTodayIso = () => new Date().toISOString().slice(0, 10);

export const JournalRecordModal: React.FC<JournalRecordModalProps> = ({
  journal,
  editingRecord,
  optionsByField,
  isLoadingOptions,
  onClose,
}) => {
  const [createRecord, { isLoading: isCreating }] = useCreateJournalRecordMutation();
  const [updateRecord, { isLoading: isUpdating }] = useUpdateJournalRecordMutation();

  const [recordDate, setRecordDate] = useState(getTodayIso());
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (editingRecord) {
      setRecordDate(editingRecord.recordDate || getTodayIso());
      setFormData({ ...(editingRecord.data || {}) });
    } else {
      setRecordDate(getTodayIso());
      const initial: Record<string, unknown> = {};
      journal.fields.forEach((f) => {
        if (f.editorType === 'checkbox') initial[f.key] = false;
      });
      setFormData(initial);
    }
    setError(null);
  }, [editingRecord, journal]);

  const handleFieldChange = (key: string, nextValue: unknown) => {
    setFormData((prev) => ({ ...prev, [key]: nextValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!recordDate) {
      setError('Укажите дату записи');
      return;
    }

    const validationError = validateJournalRecord(journal.fields, formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      if (editingRecord) {
        await updateRecord({
          recordId: editingRecord.id,
          recordDate,
          data: formData,
        }).unwrap();
      } else {
        await createRecord({
          journalId: journal.id,
          recordDate,
          data: formData,
        }).unwrap();
      }
      onClose();
    } catch (err) {
      setError(err);
    }
  };

  const isBusy = isCreating || isUpdating;

  return createPortal(
    <div className="journals-modal-backdrop" onClick={onClose}>
      <div className="journals-modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="journals-modal-header">
          <span>
            {editingRecord
              ? `✏️ Редактирование записи #${editingRecord.id} (${journal.title})`
              : `➕ Новая запись в журнал «${journal.title}»`}
          </span>
          <button
            type="button"
            className="erp-cmd-btn"
            onClick={onClose}
            disabled={isBusy}
          >
            ✖
          </button>
        </div>

        <form onSubmit={handleSubmit} className="journals-modal-body erp-v8-scrollbar">
          {Boolean(error) && <ErpErrorBanner error={error} />}

          <div className="journals-field-row">
            <label className="journals-field-label">
              Дата записи<span className="journals-field-required">*</span>
            </label>
            <input
              type="date"
              className="journals-input"
              value={recordDate}
              onChange={(e) => setRecordDate(e.target.value)}
              required
            />
          </div>

          {journal.fields.map((field) => (
            <div key={field.key} className="journals-field-row">
              {field.editorType !== 'checkbox' && (
                <label className="journals-field-label">
                  {field.label}
                  {field.required && <span className="journals-field-required">*</span>}
                </label>
              )}

              <JournalFieldEditorRenderer
                field={field}
                value={formData[field.key]}
                resolvedOptions={optionsByField[field.key] || []}
                isLoadingOptions={isLoadingOptions}
                onChange={handleFieldChange}
              />
            </div>
          ))}

          <div className="journals-modal-footer">
            <button type="submit" className="bookings-create-btn" disabled={isBusy}>
              💾 {isBusy ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button
              type="button"
              className="erp-cmd-btn"
              onClick={onClose}
              disabled={isBusy}
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
