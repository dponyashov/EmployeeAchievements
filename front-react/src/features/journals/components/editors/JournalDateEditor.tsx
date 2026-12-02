import React from 'react';
import type { JournalEditorBaseProps } from './JournalTextEditor';

export const JournalDateEditor: React.FC<JournalEditorBaseProps> = ({
  field,
  value,
  onChange,
}) => {
  const strValue = value === null || value === undefined ? '' : String(value);

  return (
    <input
      type="date"
      className="journals-input"
      value={strValue}
      onChange={(e) => onChange(field.key, e.target.value)}
    />
  );
};
