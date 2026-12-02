import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLazyGetJournalRecordsQuery, type JournalMeta } from '../journalsApi';
import {
  exportJournalToExcel,
  type JournalColumnDef,
} from '../utils/exportJournalToExcel';
import { ErpErrorBanner } from '../../../components/ui/ErpErrorBanner';

export interface JournalExportModalProps {
  journal: JournalMeta;
  allColumns: JournalColumnDef[];
  initialVisibleMap: Record<string, boolean>;
  defaultFrom: string;
  defaultTo: string;
  labelsByField: Record<string, Record<string, string>>;
  onClose: () => void;
}

export const JournalExportModal: React.FC<JournalExportModalProps> = ({
  journal,
  allColumns,
  initialVisibleMap,
  defaultFrom,
  defaultTo,
  labelsByField,
  onClose,
}) => {
  const [exportFrom, setExportFrom] = useState(defaultFrom);
  const [exportTo, setExportTo] = useState(defaultTo);
  const [selectedCols, setSelectedCols] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<unknown>(null);

  const [triggerFetch, { isFetching: isExporting }] = useLazyGetJournalRecordsQuery();

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    allColumns.forEach((c) => {
      initial[c.key] = initialVisibleMap[c.key] !== false;
    });
    setSelectedCols(initial);
  }, [allColumns, initialVisibleMap]);

  const toggleColumn = (key: string) => {
    setSelectedCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectAll = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    allColumns.forEach((c) => {
      next[c.key] = checked;
    });
    setSelectedCols(next);
  };

  const handleConfirmExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!exportFrom || !exportTo) {
      setError('Укажите начальную и конечную даты выгрузки.');
      return;
    }
    if (exportFrom > exportTo) {
      setError('Дата «С» не может быть больше даты «По».');
      return;
    }

    const columnsToExport = allColumns.filter((c) => selectedCols[c.key]);
    if (columnsToExport.length === 0) {
      setError('Выберите хотя бы одну колонку для выгрузки в Excel.');
      return;
    }

    try {
      const fullData = await triggerFetch({
        journalId: journal.id,
        from: exportFrom,
        to: exportTo,
        page: 0,
        size: 5000,
      }).unwrap();

      exportJournalToExcel(
        journal,
        fullData.content,
        columnsToExport,
        labelsByField,
        exportFrom,
        exportTo,
      );
      onClose();
    } catch (err) {
      setError(err);
    }
  };

  return createPortal(
    <div className="journals-modal-backdrop" onClick={onClose}>
      <div className="journals-modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="journals-modal-header">
          <span>📥 Выгрузка журнала «{journal.title}» в Excel</span>
          <button
            type="button"
            className="erp-cmd-btn"
            onClick={onClose}
            disabled={isExporting}
          >
            ✖
          </button>
        </div>

        <form
          onSubmit={handleConfirmExport}
          className="journals-modal-body erp-v8-scrollbar"
        >
          {Boolean(error) && <ErpErrorBanner error={error} />}

          <div className="journals-meta-grid-2">
            <div className="journals-field-row">
              <label className="journals-field-label">Период С:</label>
              <input
                type="date"
                className="journals-input"
                value={exportFrom}
                onChange={(e) => setExportFrom(e.target.value)}
                required
              />
            </div>

            <div className="journals-field-row">
              <label className="journals-field-label">Период По:</label>
              <input
                type="date"
                className="journals-input"
                value={exportTo}
                onChange={(e) => setExportTo(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="dir-section-header">
            <span className="journals-field-label">
              Колонки для выгрузки (по умолчанию — видимые в таблице):
            </span>
            <div className="journals-toolbar-group">
              <button
                type="button"
                className="erp-cmd-btn"
                onClick={() => handleSelectAll(true)}
              >
                Выбрать все
              </button>
              <button
                type="button"
                className="erp-cmd-btn"
                onClick={() => handleSelectAll(false)}
              >
                Снять все
              </button>
            </div>
          </div>

          <div className="journals-meta-grid-2">
            {allColumns.map((col) => (
              <label key={col.key} className="bookings-toolbar-right">
                <input
                  type="checkbox"
                  checked={Boolean(selectedCols[col.key])}
                  onChange={() => toggleColumn(col.key)}
                />
                <span>{col.label}</span>
              </label>
            ))}
          </div>

          <div className="journals-modal-footer">
            <button type="submit" className="bookings-create-btn" disabled={isExporting}>
              📥 {isExporting ? 'Формирование файла...' : 'Скачать Excel (.xlsx)'}
            </button>
            <button
              type="button"
              className="erp-cmd-btn"
              onClick={onClose}
              disabled={isExporting}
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
