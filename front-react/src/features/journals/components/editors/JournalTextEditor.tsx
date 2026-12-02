import React from 'react';
import type { JournalFieldMeta } from '../../journalsApi';

export interface JournalEditorBaseProps {
  field: JournalFieldMeta;
  value: unknown;
  onChange: (key: string, nextValue: unknown) => void;
}

export const JournalTextEditor: React.FC<JournalEditorBaseProps> = ({
  field,
  value,
  onChange,
}) => {
  const strValue = value === null || value === undefined ? '' : String(value);
  const maxLength = field.validation?.maxLength ?? undefined;

  if (field.editorType === 'textarea') {
    return (
      <textarea
        className="journals-textarea"
        value={strValue}
        maxLength={maxLength}
        onChange={(e) => onChange(field.key, e.target.value)}
      />
    );
  }

  return (
    <input
      type="text"
      className="journals-input"
      value={strValue}
      maxLength={maxLength}
      onChange={(e) => onChange(field.key, e.target.value)}
    />
  );
};
