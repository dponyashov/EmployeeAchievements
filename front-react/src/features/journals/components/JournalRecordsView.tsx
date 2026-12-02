import React, { useState, useEffect, useMemo } from 'react';
import {
  useApproveJournalRecordMutation,
  useDeleteJournalRecordMutation,
  useGetJournalRecordsQuery,
  type JournalMeta,
  type JournalRecord,
} from '../journalsApi';
import { useResolvedSelectOptions } from '../hooks/useResolvedSelectOptions';
import { type JournalColumnDef } from '../utils/exportJournalToExcel';
import { ErpErrorBanner } from '../../../components/ui/ErpErrorBanner';
import { ErpColumnSelector } from '../../../components/ui/ErpColumnSelector';
import { ErpPagination } from '../../../components/ui/ErpPagination';
import { JournalRecordModal } from './JournalRecordModal';
import { JournalExportModal } from './JournalExportModal';

export interface JournalRecordsViewProps {
  journal: JournalMeta;
  onBackToList: () => void;
}

const getDefaultFromDate = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 10);
};

const getTodayDate = () => new Date().toISOString().slice(0, 10);

export const JournalRecordsView: React.FC<JournalRecordsViewProps> = ({
  journal,
  onBackToList,
}) => {
  const [fromDate, setFromDate] = useState(getDefaultFromDate);
  const [toDate, setToDate] = useState(getTodayDate);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<JournalRecord | null>(null);
  const [error, setError] = useState<unknown>(null);

  const [exportModalOpen, setExportModalOpen] = useState(false);

  const {
    optionsByField,
    labelsByField,
    isLoading: isLoadingOptions,
  } = useResolvedSelectOptions(journal?.fields || []);

  const { data: recordsPage, isFetching } = useGetJournalRecordsQuery(
    {
      journalId: journal?.id ?? 0,
      from: fromDate,
      to: toDate,
      page,
      size: pageSize,
    },
    { skip: !journal },
  );
  const [deleteRecord] = useDeleteJournalRecordMutation();
  const [approveRecord] = useApproveJournalRecordMutation();

  const allColumns: JournalColumnDef[] = useMemo(() => {
    if (!journal) return [];
    const base: JournalColumnDef[] = [
      { key: '__recordDate', label: 'Дата записи' },
      ...journal.fields.map((f) => ({ key: f.key, label: f.label })),
      { key: '__author', label: 'Автор записи' },
    ];
    if (journal.requiresApproval) {
      base.push({ key: '__approvers', label: 'Согласовали' });
    }
    return base;
  }, [journal]);

  const storageKey = journal
    ? `erp_journal_cols_${journal.code}`
    : 'erp_journal_cols_default';

  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (allColumns.length === 0) return;
    const defaultMap = Object.fromEntries(allColumns.map((c) => [c.key, true]));
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, boolean>;
        const merged = Object.fromEntries(
          allColumns.map((c) => [c.key, parsed[c.key] !== false]),
        );
        if (Object.values(merged).some(Boolean)) {
          setVisibleMap(merged);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    setVisibleMap(defaultMap);
  }, [allColumns, storageKey]);

  const handleToggleColumn = (key: string) => {
    setVisibleMap((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleShowAllColumns = () => {
    const allTrue = Object.fromEntries(allColumns.map((c) => [c.key, true]));
    setVisibleMap(allTrue);
    try {
      localStorage.setItem(storageKey, JSON.stringify(allTrue));
    } catch {
      // ignore storage errors
    }
  };

  const visibleColumns = useMemo(
    () => allColumns.filter((c) => visibleMap[c.key] !== false),
    [allColumns, visibleMap],
  );

  const handleDelete = async (rec: JournalRecord) => {
    if (!window.confirm(`Удалить запись #${rec.id} от ${rec.recordDate}?`)) {
      return;
    }
    try {
      setError(null);
      await deleteRecord(rec.id).unwrap();
    } catch (err) {
      setError(err);
    }
  };

  const handleApprove = async (rec: JournalRecord) => {
    try {
      setError(null);
      await approveRecord(rec.id).unwrap();
    } catch (err) {
      setError(err);
    }
  };

  const renderCellValue = (rec: JournalRecord, colKey: string) => {
    if (colKey === '__recordDate') return rec.recordDate;
    if (colKey === '__author') return rec.authorFullName;
    if (colKey === '__approvers') {
      if (!rec.approvers || rec.approvers.length === 0) {
        return <span className="journals-unapproved-text">Не согласовано</span>;
      }
      return (
        <div className="journals-approvers-list">
          {rec.approvers.map((ap) => (
            <span key={ap.profileId} className="journals-approver-chip">
              ✔ {ap.fullName} (
              {new Date(ap.approvedAt).toLocaleString('ru-RU', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
              )
            </span>
          ))}
        </div>
      );
    }

    const raw = rec.data?.[colKey];
    const fieldMeta = journal?.fields.find((f) => f.key === colKey);
    if (fieldMeta?.editorType === 'checkbox') {
      return raw === true || String(raw) === 'true' ? '✔ Да' : 'Нет';
    }
    if (fieldMeta?.editorType === 'select') {
      const strVal = raw == null ? '' : String(raw);
      return labelsByField[colKey]?.[strVal] ?? strVal;
    }
    return raw == null || raw === '' ? '—' : String(raw);
  };
  if (!journal) {
    return (
      <div className="tasks-emp-position">
        Нет доступных журналов. Обратитесь к администратору для настройки типов журналов.
      </div>
    );
  }

  return (
    <>
      {Boolean(error) && <ErpErrorBanner error={error} />}

      <div className="journals-toolbar">
        <div className="journals-toolbar-group">
          <button type="button" className="erp-cmd-btn" onClick={onBackToList}>
            ⬅ К списку журналов
          </button>

          <label className="journals-field-label">С:</label>
          <input
            type="date"
            className="journals-date-input"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(0);
            }}
          />

          <label className="journals-field-label">По:</label>
          <input
            type="date"
            className="journals-date-input"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(0);
            }}
          />
        </div>

        <div className="journals-toolbar-group">
          <button
            type="button"
            className="bookings-create-btn"
            onClick={() => {
              setEditingRecord(null);
              setModalOpen(true);
            }}
          >
            ➕ Добавить запись
          </button>

          <ErpColumnSelector
            columns={allColumns}
            visibleColumns={visibleMap}
            onToggleColumn={handleToggleColumn}
            onShowAll={handleShowAllColumns}
          />

          <button
            type="button"
            className="erp-cmd-btn"
            onClick={() => setExportModalOpen(true)}
          >
            📥 Выгрузить в Excel
          </button>
        </div>
      </div>

      <div className="journals-table-wrap erp-v8-scrollbar">
        <table className="erp-v8-table">
          <thead>
            <tr>
              {visibleColumns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {isFetching ? (
              <tr>
                <td colSpan={visibleColumns.length + 1} className="text-center">
                  Загрузка записей журнала...
                </td>
              </tr>
            ) : (recordsPage?.content || []).length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + 1} className="text-center">
                  За выбранный период записей не найдено.
                </td>
              </tr>
            ) : (
              recordsPage!.content.map((rec) => (
                <tr key={rec.id}>
                  {visibleColumns.map((col) => (
                    <td key={col.key}>{renderCellValue(rec, col.key)}</td>
                  ))}
                  <td>
                    <div className="journals-actions-cell">
                      {journal.requiresApproval && rec.canApprove && (
                        <button
                          type="button"
                          className="erp-cmd-btn"
                          onClick={() => void handleApprove(rec)}
                          title="Согласовать запись"
                        >
                          ✔️
                        </button>
                      )}
                      {rec.canEdit && (
                        <button
                          type="button"
                          className="erp-cmd-btn"
                          onClick={() => {
                            setEditingRecord(rec);
                            setModalOpen(true);
                          }}
                          title="Редактировать запись"
                        >
                          ✏️
                        </button>
                      )}
                      {rec.canDelete && (
                        <button
                          type="button"
                          className="erp-cmd-btn erp-cmd-btn--danger"
                          onClick={() => void handleDelete(rec)}
                          title="Удалить запись"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="journals-toolbar">
        <div className="journals-toolbar-group">
          <label className="journals-field-label">Записей на странице:</label>
          <select
            className="journals-date-input"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <ErpPagination
          totalElements={recordsPage?.totalElements ?? 0}
          currentPage={recordsPage?.page ?? page}
          totalPages={recordsPage?.totalPages ?? 1}
          onPageChange={setPage}
        />
      </div>

      {modalOpen && (
        <JournalRecordModal
          journal={journal}
          editingRecord={editingRecord}
          optionsByField={optionsByField}
          isLoadingOptions={isLoadingOptions}
          onClose={() => setModalOpen(false)}
        />
      )}
      {exportModalOpen && (
        <JournalExportModal
          journal={journal}
          allColumns={allColumns}
          initialVisibleMap={visibleMap}
          defaultFrom={fromDate}
          defaultTo={toDate}
          labelsByField={labelsByField}
          onClose={() => setExportModalOpen(false)}
        />
      )}
    </>
  );
};
