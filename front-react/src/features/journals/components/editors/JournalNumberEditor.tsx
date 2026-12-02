import React from 'react';
import type { JournalEditorBaseProps } from './JournalTextEditor';

export const JournalNumberEditor: React.FC<JournalEditorBaseProps> = ({
  field,
  value,
  onChange,
}) => {
  const strValue = value === null || value === undefined ? '' : String(value);

  return (
    <input
      type="number"
      step="any"
      className="journals-input"
      value={strValue}
      min={field.validation?.min ?? undefined}
      max={field.validation?.max ?? undefined}
      onChange={(e) =>
        onChange(field.key, e.target.value === '' ? '' : Number(e.target.value))
      }
    />
  );
};
