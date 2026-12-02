import React from 'react';
import type { SelectOptionItem } from '../../journalsApi';
import type { JournalEditorBaseProps } from './JournalTextEditor';

export interface JournalSelectEditorProps extends JournalEditorBaseProps {
  resolvedOptions: SelectOptionItem[];
  isLoadingOptions?: boolean;
}

export const JournalSelectEditor: React.FC<JournalSelectEditorProps> = ({
  field,
  value,
  resolvedOptions,
  isLoadingOptions,
  onChange,
}) => {
  const strValue = value === null || value === undefined ? '' : String(value);

  return (
    <select
      className="journals-select"
      value={strValue}
      disabled={isLoadingOptions}
      onChange={(e) => onChange(field.key, e.target.value)}
    >
      <option value="">
        {isLoadingOptions ? 'Загрузка списка...' : '— Выберите значение —'}
      </option>
      {resolvedOptions.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};
