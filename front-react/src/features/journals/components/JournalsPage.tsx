import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppSelector } from '../../../app/store';
import { useGetJournalsQuery } from '../journalsApi';
import { JournalListFeed } from './JournalListFeed';
import { JournalRecordsView } from './JournalRecordsView';
import { JournalSettingsTab } from './JournalSettingsTab';
import { ErpErrorBanner } from '../../../components/ui/ErpErrorBanner';
import '../../testing/testing.css';
import '../journals.css';

type JournalsTab = 'records' | 'settings';

export const JournalsPage: React.FC = () => {
  const appTitle = import.meta.env.VITE_APP_TITLE;
  document.title = `Ведение журналов — ${appTitle}`;

  const [searchParams, setSearchParams] = useSearchParams();
  const roles = useAppSelector((state) => state.auth.user?.roles || []);

  const canManageJournals =
    roles.includes('ROLE_ADMIN') || roles.includes('ROLE_SERVICE');

  const rawTab = searchParams.get('tab');
  const activeTab: JournalsTab =
    rawTab === 'settings' && canManageJournals ? 'settings' : 'records';

  const rawJournalId = searchParams.get('journalId');
  const selectedJournalId = rawJournalId ? Number(rawJournalId) : null;

  const { data: journals = [], isLoading, error } = useGetJournalsQuery();

  const activeJournal =
    selectedJournalId !== null
      ? (journals.find((j) => j.id === selectedJournalId) ?? null)
      : null;

  const currentTitle =
    activeTab === 'settings'
      ? '⚙️ Настройка журналов'
      : activeJournal
        ? `📒 ${activeJournal.title}`
        : '📒 Ведение журналов';

  useEffect(() => {
    const cleanTitle = currentTitle.replace(/^[^\p{L}\p{N}]+/u, '').trim();
    document.title = `${cleanTitle} — ${appTitle}`;
  }, [currentTitle]);

  const handleSwitchTab = (nextTab: JournalsTab) => {
    const next = new URLSearchParams();
    next.set('tab', nextTab);
    setSearchParams(next, { replace: true });
  };

  const handleSelectJournal = (journalId: number) => {
    const next = new URLSearchParams();
    next.set('tab', 'records');
    next.set('journalId', String(journalId));
    setSearchParams(next);
  };

  const handleBackToList = () => {
    const next = new URLSearchParams();
    next.set('tab', 'records');
    setSearchParams(next);
  };

  return (
    <div className="testing-page">
      <div className="testing-topbar">
        <div className="testing-topbar-left">
          <h2 className="testing-page-title">{currentTitle}</h2>
        </div>

        <div className="testing-tabs">
          <button
            type="button"
            className={`testing-tab-btn ${
              activeTab === 'records' ? 'testing-tab-btn--active' : ''
            }`}
            onClick={() => handleSwitchTab('records')}
          >
            📒 Записи журналов
          </button>

          {canManageJournals && (
            <button
              type="button"
              className={`testing-tab-btn ${
                activeTab === 'settings' ? 'testing-tab-btn--active' : ''
              }`}
              onClick={() => handleSwitchTab('settings')}
            >
              ⚙️ Настройки журналов
            </button>
          )}
        </div>
      </div>

      <div className="testing-content erp-v8-scrollbar">
        {Boolean(error) && <ErpErrorBanner error={error} />}

        {activeTab === 'settings' && canManageJournals ? (
          <JournalSettingsTab journals={journals} />
        ) : isLoading ? (
          <div>Загрузка журналов...</div>
        ) : activeJournal ? (
          <JournalRecordsView journal={activeJournal} onBackToList={handleBackToList} />
        ) : (
          <JournalListFeed
            journals={journals}
            canManageJournals={canManageJournals}
            onSelectJournal={handleSelectJournal}
            onOpenSettings={() => handleSwitchTab('settings')}
          />
        )}
      </div>
    </div>
  );
};
