import * as XLSX from 'xlsx';
import type { JournalMeta, JournalRecord } from '../journalsApi';

export interface JournalColumnDef {
  key: string;
  label: string;
}

const formatApproversList = (rec: JournalRecord): string => {
  if (!rec.approvers || rec.approvers.length === 0) {
    return 'Не согласовано';
  }
  return rec.approvers
    .map((a) => {
      const dt = a.approvedAt ? new Date(a.approvedAt).toLocaleString('ru-RU') : '';
      return dt ? `${a.fullName} (${dt})` : a.fullName;
    })
    .join('; ');
};

export const exportJournalToExcel = (
  journal: JournalMeta,
  records: JournalRecord[],
  visibleColumns: JournalColumnDef[],
  resolvedLabelsMap: Record<string, Record<string, string>>,
  from: string,
  to: string,
) => {
  const rows = records.map((rec) => {
    const rowObj: Record<string, string | number> = {};

    for (const col of visibleColumns) {
      if (col.key === '__recordDate') {
        rowObj[col.label] = rec.recordDate;
      } else if (col.key === '__author') {
        rowObj[col.label] = rec.authorFullName;
      } else if (col.key === '__approvers') {
        rowObj[col.label] = formatApproversList(rec);
      } else {
        const raw = rec.data?.[col.key];
        const fieldMeta = journal.fields.find((f) => f.key === col.key);
        if (fieldMeta?.editorType === 'checkbox') {
          rowObj[col.label] = raw === true || raw === 'true' ? 'Да' : 'Нет';
        } else if (fieldMeta?.editorType === 'select') {
          const strVal = raw == null ? '' : String(raw);
          rowObj[col.label] = resolvedLabelsMap[col.key]?.[strVal] ?? strVal;
        } else {
          rowObj[col.label] = raw == null ? '' : String(raw);
        }
      }
    }

    return rowObj;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, journal.code.slice(0, 31));
  XLSX.writeFile(workbook, `${journal.code}_${from}_${to}.xlsx`);
};
