import React from 'react';
import type { JournalMeta } from '../journalsApi';

export interface JournalListFeedProps {
  journals: JournalMeta[];
  canManageJournals: boolean;
  onSelectJournal: (journalId: number) => void;
  onOpenSettings: () => void;
}

export const JournalListFeed: React.FC<JournalListFeedProps> = ({
  journals,
  canManageJournals,
  onSelectJournal,
  onOpenSettings,
}) => {
  if (journals.length === 0) {
    return (
      <div className="journals-field-row">
        <div className="tasks-emp-position">Нет доступных журналов.</div>
        {canManageJournals && (
          <div>
            <button
              type="button"
              className="bookings-create-btn"
              onClick={onOpenSettings}
            >
              ⚙️ Создать первый журнал в настройках
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="journals-feed-grid">
      {journals.map((j) => (
        <div
          key={j.id}
          className="journals-feed-card"
          onClick={() => onSelectJournal(j.id)}
        >
          <div className="dir-section-header">
            <strong className="journals-feed-title">📒 {j.title}</strong>
            <span className="testing-badge">{j.code}</span>
          </div>

          <div className="journals-feed-desc">
            {j.description || 'Регистрация и ведение записей в журнале'}
          </div>

          <div className="dir-section-header">
            <span className="tasks-emp-position">
              {j.requiresApproval ? '✔ Требуется согласование' : 'Без согласования'} •
              Полей: {j.fields.length}
            </span>
            <button
              type="button"
              className="bookings-create-btn"
              onClick={(e) => {
                e.stopPropagation();
                onSelectJournal(j.id);
              }}
            >
              Открыть ➔
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
