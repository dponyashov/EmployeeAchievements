import React from 'react';
import type { SelectOptionItem } from '../../journalsApi';
import { JournalTextEditor, type JournalEditorBaseProps } from './JournalTextEditor';
import { JournalNumberEditor } from './JournalNumberEditor';
import { JournalDateEditor } from './JournalDateEditor';
import { JournalCheckboxEditor } from './JournalCheckboxEditor';
import { JournalSelectEditor } from './JournalSelectEditor';
import { JournalTimeEditor } from './JournalTimeEditor';

export interface JournalFieldEditorRendererProps extends JournalEditorBaseProps {
  resolvedOptions?: SelectOptionItem[];
  isLoadingOptions?: boolean;
}

export const JournalFieldEditorRenderer: React.FC<JournalFieldEditorRendererProps> = ({
  field,
  value,
  resolvedOptions = [],
  isLoadingOptions,
  onChange,
}) => {
  switch (field.editorType) {
    case 'textarea':
    case 'text':
      return <JournalTextEditor field={field} value={value} onChange={onChange} />;
    case 'number':
      return <JournalNumberEditor field={field} value={value} onChange={onChange} />;
    case 'date':
      return <JournalDateEditor field={field} value={value} onChange={onChange} />;
    case 'checkbox':
      return <JournalCheckboxEditor field={field} value={value} onChange={onChange} />;
    case 'time':
      return <JournalTimeEditor field={field} value={value} onChange={onChange} />;
    case 'select':
      return (
        <JournalSelectEditor
          field={field}
          value={value}
          resolvedOptions={resolvedOptions}
          isLoadingOptions={isLoadingOptions}
          onChange={onChange}
        />
      );
    default:
      return <JournalTextEditor field={field} value={value} onChange={onChange} />;
  }
};
