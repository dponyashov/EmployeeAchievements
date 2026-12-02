import { useState, useEffect } from 'react';
import { axiosInstance } from '../../../api/axios';
import type { JournalFieldMeta, SelectOptionItem } from '../journalsApi';

export interface ResolvedSelectState {
  optionsByField: Record<string, SelectOptionItem[]>;
  labelsByField: Record<string, Record<string, string>>;
  isLoading: boolean;
}

const formatDirectoryLabel = (
  item: Record<string, unknown>,
  labelField: string,
): string => {
  const mainVal = item[labelField];
  const mainStr = mainVal == null ? '' : String(mainVal).trim();

  // Если справочник сотрудников (/directory/profile) и выбрано lastName — дополняем именем
  if (labelField === 'lastName' && typeof item.firstName === 'string') {
    return `${mainStr} ${item.firstName}`.trim();
  }
  return mainStr || String(item.id ?? '');
};

export const useResolvedSelectOptions = (
  fields: JournalFieldMeta[],
): ResolvedSelectState => {
  const [optionsByField, setOptionsByField] = useState<
    Record<string, SelectOptionItem[]>
  >({});
  const [labelsByField, setLabelsByField] = useState<
    Record<string, Record<string, string>>
  >({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const loadAll = async () => {
      const selectFields = fields.filter((f) => f.editorType === 'select');
      if (selectFields.length === 0) {
        setOptionsByField({});
        setLabelsByField({});
        return;
      }

      setIsLoading(true);
      const nextOptions: Record<string, SelectOptionItem[]> = {};
      const nextLabels: Record<string, Record<string, string>> = {};

      await Promise.all(
        selectFields.map(async (field) => {
          const src = field.selectSource;
          if (!src) {
            nextOptions[field.key] = [];
            nextLabels[field.key] = {};
            return;
          }

          if (src.mode === 'static') {
            const opts = src.options || [];
            nextOptions[field.key] = opts;
            nextLabels[field.key] = Object.fromEntries(
              opts.map((o) => [String(o.value), o.label]),
            );
            return;
          }

          if (src.mode === 'directory' && src.endpoint) {
            try {
              const cleanUrl = src.endpoint.startsWith('/api/')
                ? src.endpoint.slice(4)
                : src.endpoint;
              const resp = await axiosInstance.get<unknown[]>(cleanUrl);
              const list = Array.isArray(resp.data) ? resp.data : [];
              const valKey = src.valueField || 'id';
              const lblKey = src.labelField || 'name';

              const mapped: SelectOptionItem[] = list.map((rawItem) => {
                const obj = (rawItem || {}) as Record<string, unknown>;
                const val = obj[valKey] == null ? '' : String(obj[valKey]);
                const lbl = formatDirectoryLabel(obj, lblKey);
                return { value: val, label: lbl };
              });

              nextOptions[field.key] = mapped;
              nextLabels[field.key] = Object.fromEntries(
                mapped.map((o) => [o.value, o.label]),
              );
            } catch {
              nextOptions[field.key] = [];
              nextLabels[field.key] = {};
            }
          }
        }),
      );

      if (!isCancelled) {
        setOptionsByField(nextOptions);
        setLabelsByField(nextLabels);
        setIsLoading(false);
      }
    };

    void loadAll();
    return () => {
      isCancelled = true;
    };
  }, [fields]);

  return { optionsByField, labelsByField, isLoading };
};
