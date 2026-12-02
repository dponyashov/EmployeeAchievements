import React from 'react';
import type { JournalEditorBaseProps } from './JournalTextEditor';

export const JournalCheckboxEditor: React.FC<JournalEditorBaseProps> = ({
  field,
  value,
  onChange,
}) => {
  const checked = value === true || String(value).toLowerCase() === 'true';

  return (
    <label className="bookings-toolbar-right">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(field.key, e.target.checked)}
      />
      <span>{field.label}</span>
    </label>
  );
};
