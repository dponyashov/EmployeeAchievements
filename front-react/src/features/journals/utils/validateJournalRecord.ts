import type { JournalFieldMeta } from '../journalsApi';

export const validateJournalRecord = (
  fields: JournalFieldMeta[],
  data: Record<string, unknown>,
): string | null => {
  for (const field of fields) {
    const rawVal = data[field.key];
    const strVal = rawVal === null || rawVal === undefined ? '' : String(rawVal).trim();

    if (field.required) {
      if (field.editorType === 'checkbox') {
        if (rawVal !== true && strVal.toLowerCase() !== 'true') {
          return `Поле «${field.label}» обязательно должно быть отмечено`;
        }
      } else if (!strVal) {
        return `Заполните обязательное поле «${field.label}»`;
      }
    }

    if (!strVal || field.editorType === 'select' || field.editorType === 'checkbox') {
      continue;
    }

    const v = field.validation;
    if (!v) continue;

    if (v.minLength != null && strVal.length < v.minLength) {
      return `Поле «${field.label}»: минимальная длина ${v.minLength} симв.`;
    }
    if (v.maxLength != null && strVal.length > v.maxLength) {
      return `Поле «${field.label}»: максимальная длина ${v.maxLength} симв.`;
    }
    if (v.pattern) {
      try {
        const regex = new RegExp(`^(?:${v.pattern})$`);
        if (!regex.test(strVal)) {
          return `Поле «${field.label}»: ${v.patternMessage || 'значение не соответствует формату'}`;
        }
      } catch {
        // Некорректный regex в метаданных — пропускаем клиентскую проверку
      }
    }
    if (field.dataType === 'number' || field.editorType === 'number') {
      const num = Number(strVal.replace(',', '.'));
      if (Number.isNaN(num)) {
        return `Поле «${field.label}» должно содержать число`;
      }
      if (v.min != null && num < v.min) {
        return `Поле «${field.label}»: минимальное значение ${v.min}`;
      }
      if (v.max != null && num > v.max) {
        return `Поле «${field.label}»: максимальное значение ${v.max}`;
      }
    }
  }

  return null;
};
