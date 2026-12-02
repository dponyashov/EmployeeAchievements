import React, { useState } from 'react';
import {
  useCreateJournalMutation,
  useUpdateJournalMutation,
  useDeleteJournalMutation,
  type JournalMeta,
  type JournalFieldMeta,
  type JournalFieldDataType,
  type JournalFieldEditorType,
} from '../journalsApi';
import { ErpErrorBanner } from '../../../components/ui/ErpErrorBanner';

export interface JournalSettingsTabProps {
  journals: JournalMeta[];
}

const createEmptyField = (index: number): JournalFieldMeta => ({
  key: `field_${index}`,
  label: `Поле №${index}`,
  dataType: 'string',
  editorType: 'text',
  required: false,
  validation: {},
  selectSource: {
    mode: 'static',
    options: [{ value: 'opt1', label: 'Вариант 1' }],
    endpoint: '/directory/department',
    valueField: 'id',
    labelField: 'name',
  },
});

export const JournalSettingsTab: React.FC<JournalSettingsTabProps> = ({ journals }) => {
  const [createJournal, { isLoading: isCreating }] = useCreateJournalMutation();
  const [updateJournal, { isLoading: isUpdating }] = useUpdateJournalMutation();
  const [deleteJournal] = useDeleteJournalMutation();

  const [selectedId, setSelectedId] = useState<number | 'new' | null>(null);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [fields, setFields] = useState<JournalFieldMeta[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const handleSelectJournal = (j: JournalMeta) => {
    setSelectedId(j.id);
    setCode(j.code);
    setTitle(j.title);
    setDescription(j.description || '');
    setRequiresApproval(Boolean(j.requiresApproval));
    setIsActive(Boolean(j.isActive));
    setFields(
      j.fields.map((f) => ({
        ...f,
        validation: f.validation ? { ...f.validation } : {},
        selectSource: f.selectSource
          ? {
              mode: f.selectSource.mode || 'static',
              options: f.selectSource.options
                ? f.selectSource.options.map((o) => ({ ...o }))
                : [],
              endpoint: f.selectSource.endpoint || '',
              valueField: f.selectSource.valueField || 'id',
              labelField: f.selectSource.labelField || 'name',
            }
          : {
              mode: 'static',
              options: [],
              endpoint: '/directory/department',
              valueField: 'id',
              labelField: 'name',
            },
      })),
    );
    setError(null);
    setSuccessMsg(null);
  };

  const handleCreateNew = () => {
    setSelectedId('new');
    setCode('');
    setTitle('');
    setDescription('');
    setRequiresApproval(false);
    setIsActive(true);
    setFields([createEmptyField(1)]);
    setError(null);
    setSuccessMsg(null);
  };

  const updateFieldAt = (
    idx: number,
    updater: (prev: JournalFieldMeta) => JournalFieldMeta,
  ) => {
    setFields((prev) => prev.map((item, i) => (i === idx ? updater(item) : item)));
  };
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    try {
      const payload = {
        code: code.trim(),
        title: title.trim(),
        description: description.trim(),
        requiresApproval,
        isActive,
        fields,
      };

      if (selectedId === 'new') {
        const created = await createJournal(payload).unwrap();
        handleSelectJournal(created);
        setSuccessMsg('Новый журнал успешно создан.');
      } else if (typeof selectedId === 'number') {
        const updated = await updateJournal({
          id: selectedId,
          data: payload,
        }).unwrap();
        handleSelectJournal(updated);
        setSuccessMsg('Настройки журнала сохранены.');
      }
    } catch (err) {
      setError(err);
    }
  };

  const handleDelete = async (j: JournalMeta) => {
    if (!window.confirm(`Удалить журнал «${j.title}» (${j.code}) и все его записи?`)) {
      return;
    }
    try {
      await deleteJournal(j.id).unwrap();
      if (selectedId === j.id) setSelectedId(null);
    } catch (err) {
      setError(err);
    }
  };

  const isBusy = isCreating || isUpdating;

  return (
    <div className="journals-designer-split">
      <div className="journals-designer-list erp-v8-scrollbar">
        <div className="dir-section-header">
          <strong>Типы журналов</strong>
          <button type="button" className="bookings-create-btn" onClick={handleCreateNew}>
            ➕ Новый
          </button>
        </div>

        <table className="erp-v8-table">
          <thead>
            <tr>
              <th>Тип</th>
              <th>Наименование</th>
              <th className="dir-col-code-sm">Действ.</th>
            </tr>
          </thead>
          <tbody>
            {journals.map((j) => (
              <tr
                key={j.id}
                className={selectedId === j.id ? 'erp-row-selected' : ''}
                onClick={() => handleSelectJournal(j)}
              >
                <td className="font-medium">{j.code}</td>
                <td>{j.title}</td>
                <td className="text-center">
                  <button
                    type="button"
                    className="erp-cmd-btn erp-cmd-btn--danger"
                    title="Удалить журнал"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDelete(j);
                    }}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="journals-designer-form erp-v8-scrollbar">
        {selectedId === null ? (
          <div className="tasks-emp-position">
            Выберите журнал слева для настройки метаданных или нажмите «➕ Новый».
          </div>
        ) : (
          <form onSubmit={handleSave} className="journals-field-row">
            {Boolean(error) && <ErpErrorBanner error={error} />}
            {successMsg && (
              <div className="testing-badge testing-badge--success">{successMsg}</div>
            )}

            <div className="dir-section-header">
              <strong>
                {selectedId === 'new'
                  ? 'Создание нового журнала'
                  : `Настройка журнала: ${title}`}
              </strong>
              <button type="submit" className="bookings-create-btn" disabled={isBusy}>
                💾 {isBusy ? 'Сохранение...' : 'Сохранить настройки'}
              </button>
            </div>

            <div className="journals-meta-grid-2">
              <div className="journals-field-row">
                <label className="journals-field-label">
                  Тип / Код журнала (например, NRD, business-trip)*
                </label>
                <input
                  type="text"
                  className="journals-input"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>

              <div className="journals-field-row">
                <label className="journals-field-label">Наименование журнала*</label>
                <input
                  type="text"
                  className="journals-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="journals-field-row">
              <label className="journals-field-label">Описание</label>
              <input
                type="text"
                className="journals-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="journals-toolbar-group">
              <label className="bookings-toolbar-right">
                <input
                  type="checkbox"
                  checked={requiresApproval}
                  onChange={(e) => setRequiresApproval(e.target.checked)}
                />
                <span>Требуется согласование записей</span>
              </label>

              <label className="bookings-toolbar-right">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span>Журнал активен</span>
              </label>
            </div>

            <div className="dir-section-header">
              <strong>Метаданные полей журнала ({fields.length})</strong>
              <button
                type="button"
                className="erp-cmd-btn"
                onClick={() =>
                  setFields((prev) => [...prev, createEmptyField(prev.length + 1)])
                }
              >
                ➕ Добавить поле
              </button>
            </div>
            {fields.map((f, idx) => (
              <div key={idx} className="journals-meta-field-card">
                <div className="dir-section-header">
                  <strong>
                    Поле #{idx + 1}: {f.label || f.key}
                  </strong>
                  <button
                    type="button"
                    className="erp-cmd-btn erp-cmd-btn--danger"
                    onClick={() => setFields((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    ✖ Удалить поле
                  </button>
                </div>

                <div className="journals-meta-grid-3">
                  <div className="journals-field-row">
                    <label className="journals-field-label">Ключ поля*</label>
                    <input
                      type="text"
                      className="journals-input"
                      value={f.key}
                      onChange={(e) =>
                        updateFieldAt(idx, (p) => ({
                          ...p,
                          key: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="journals-field-row">
                    <label className="journals-field-label">Заголовок / Название*</label>
                    <input
                      type="text"
                      className="journals-input"
                      value={f.label}
                      onChange={(e) =>
                        updateFieldAt(idx, (p) => ({
                          ...p,
                          label: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="journals-field-row">
                    <label className="journals-field-label">Тип данных</label>
                    <select
                      className="journals-select"
                      value={f.dataType}
                      onChange={(e) =>
                        updateFieldAt(idx, (p) => ({
                          ...p,
                          dataType: e.target.value as JournalFieldDataType,
                        }))
                      }
                    >
                      <option value="string">Строка (string)</option>
                      <option value="number">Число (number)</option>
                      <option value="date">Дата (date)</option>
                      <option value="boolean">Логический (boolean)</option>
                      <option value="time">Время (time)</option>
                    </select>
                  </div>
                </div>

                <div className="journals-meta-grid-2">
                  <div className="journals-field-row">
                    <label className="journals-field-label">
                      Компонент редактирования
                    </label>
                    <select
                      className="journals-select"
                      value={f.editorType}
                      onChange={(e) =>
                        updateFieldAt(idx, (p) => ({
                          ...p,
                          editorType: e.target.value as JournalFieldEditorType,
                        }))
                      }
                    >
                      <option value="text">Поле ввода (text)</option>
                      <option value="textarea">Многострочный текст (textarea)</option>
                      <option value="number">Числовое поле (number)</option>
                      <option value="date">Выбор даты (date)</option>
                      <option value="checkbox">Чекбокс (checkbox)</option>
                      <option value="time">Выбор времени (time)</option>
                      <option value="select">Выпадающий список (select)</option>
                    </select>
                  </div>

                  <div className="journals-field-row">
                    <label className="journals-field-label">Обязательность</label>
                    <label className="bookings-toolbar-right">
                      <input
                        type="checkbox"
                        checked={Boolean(f.required)}
                        onChange={(e) =>
                          updateFieldAt(idx, (p) => ({
                            ...p,
                            required: e.target.checked,
                          }))
                        }
                      />
                      <span>Обязательное поле</span>
                    </label>
                  </div>
                </div>

                {f.editorType === 'select' && (
                  <div className="journals-field-row">
                    <div className="journals-meta-grid-2">
                      <div className="journals-field-row">
                        <label className="journals-field-label">Источник списка</label>
                        <select
                          className="journals-select"
                          value={f.selectSource?.mode || 'static'}
                          onChange={(e) =>
                            updateFieldAt(idx, (p) => ({
                              ...p,
                              selectSource: {
                                ...(p.selectSource || {}),
                                mode: e.target.value as 'static' | 'directory',
                              },
                            }))
                          }
                        >
                          <option value="static">Константный список</option>
                          <option value="directory">Из справочника (API)</option>
                        </select>
                      </div>
                    </div>
                    {(f.selectSource?.mode || 'static') === 'static' ? (
                      <div className="journals-field-row">
                        <div className="dir-section-header">
                          <span className="journals-field-label">
                            Варианты списка (ключ / текст):
                          </span>
                          <button
                            type="button"
                            className="erp-cmd-btn"
                            onClick={() =>
                              updateFieldAt(idx, (p) => ({
                                ...p,
                                selectSource: {
                                  ...(p.selectSource || { mode: 'static' }),
                                  options: [
                                    ...(p.selectSource?.options || []),
                                    { value: '', label: '' },
                                  ],
                                },
                              }))
                            }
                          >
                            ➕ Вариант
                          </button>
                        </div>

                        {(f.selectSource?.options || []).map((opt, optIdx) => (
                          <div key={optIdx} className="journals-meta-grid-3">
                            <input
                              type="text"
                              className="journals-input"
                              placeholder="Ключ (value)"
                              value={opt.value}
                              onChange={(e) =>
                                updateFieldAt(idx, (p) => ({
                                  ...p,
                                  selectSource: {
                                    ...(p.selectSource || { mode: 'static' }),
                                    options: (p.selectSource?.options || []).map(
                                      (o, i) =>
                                        i === optIdx
                                          ? { ...o, value: e.target.value }
                                          : o,
                                    ),
                                  },
                                }))
                              }
                            />
                            <input
                              type="text"
                              className="journals-input"
                              placeholder="Текст (label)"
                              value={opt.label}
                              onChange={(e) =>
                                updateFieldAt(idx, (p) => ({
                                  ...p,
                                  selectSource: {
                                    ...(p.selectSource || { mode: 'static' }),
                                    options: (p.selectSource?.options || []).map(
                                      (o, i) =>
                                        i === optIdx
                                          ? { ...o, label: e.target.value }
                                          : o,
                                    ),
                                  },
                                }))
                              }
                            />
                            <button
                              type="button"
                              className="erp-cmd-btn erp-cmd-btn--danger"
                              onClick={() =>
                                updateFieldAt(idx, (p) => ({
                                  ...p,
                                  selectSource: {
                                    ...(p.selectSource || { mode: 'static' }),
                                    options: (p.selectSource?.options || []).filter(
                                      (_, i) => i !== optIdx,
                                    ),
                                  },
                                }))
                              }
                            >
                              ✖
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="journals-meta-grid-3">
                        <div className="journals-field-row">
                          <label className="journals-field-label">
                            Эндпоинт справочника
                          </label>
                          <input
                            type="text"
                            className="journals-input"
                            placeholder="/directory/department"
                            value={f.selectSource?.endpoint || ''}
                            onChange={(e) =>
                              updateFieldAt(idx, (p) => ({
                                ...p,
                                selectSource: {
                                  ...(p.selectSource || { mode: 'directory' }),
                                  endpoint: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                        <div className="journals-field-row">
                          <label className="journals-field-label">
                            Поле ключа (valueField)
                          </label>
                          <input
                            type="text"
                            className="journals-input"
                            placeholder="id"
                            value={f.selectSource?.valueField || ''}
                            onChange={(e) =>
                              updateFieldAt(idx, (p) => ({
                                ...p,
                                selectSource: {
                                  ...(p.selectSource || { mode: 'directory' }),
                                  valueField: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                        <div className="journals-field-row">
                          <label className="journals-field-label">
                            Текстовое поле (labelField)
                          </label>
                          <input
                            type="text"
                            className="journals-input"
                            placeholder="name"
                            value={f.selectSource?.labelField || ''}
                            onChange={(e) =>
                              updateFieldAt(idx, (p) => ({
                                ...p,
                                selectSource: {
                                  ...(p.selectSource || { mode: 'directory' }),
                                  labelField: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {f.editorType !== 'select' && f.editorType !== 'checkbox' && (
                  <div className="journals-meta-grid-3">
                    <div className="journals-field-row">
                      <label className="journals-field-label">
                        {f.editorType === 'number' ? 'Мин. значение' : 'Мин. длина'}
                      </label>
                      <input
                        type="number"
                        className="journals-input"
                        value={
                          f.editorType === 'number'
                            ? (f.validation?.min ?? '')
                            : (f.validation?.minLength ?? '')
                        }
                        onChange={(e) => {
                          const val =
                            e.target.value === '' ? null : Number(e.target.value);
                          updateFieldAt(idx, (p) => ({
                            ...p,
                            validation: {
                              ...(p.validation || {}),
                              ...(f.editorType === 'number'
                                ? { min: val }
                                : { minLength: val }),
                            },
                          }));
                        }}
                      />
                    </div>

                    <div className="journals-field-row">
                      <label className="journals-field-label">
                        {f.editorType === 'number' ? 'Макс. значение' : 'Макс. длина'}
                      </label>
                      <input
                        type="number"
                        className="journals-input"
                        value={
                          f.editorType === 'number'
                            ? (f.validation?.max ?? '')
                            : (f.validation?.maxLength ?? '')
                        }
                        onChange={(e) => {
                          const val =
                            e.target.value === '' ? null : Number(e.target.value);
                          updateFieldAt(idx, (p) => ({
                            ...p,
                            validation: {
                              ...(p.validation || {}),
                              ...(f.editorType === 'number'
                                ? { max: val }
                                : { maxLength: val }),
                            },
                          }));
                        }}
                      />
                    </div>

                    <div className="journals-field-row">
                      <label className="journals-field-label">RegExp шаблон</label>
                      <input
                        type="text"
                        className="journals-input"
                        placeholder="^[0-9]{4}$"
                        value={f.validation?.pattern || ''}
                        onChange={(e) =>
                          updateFieldAt(idx, (p) => ({
                            ...p,
                            validation: {
                              ...(p.validation || {}),
                              pattern: e.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </form>
        )}
      </div>
    </div>
  );
};
