import React from 'react';
import '../testing/testing.css';
import { CorporateChat } from './CorporateChatTile';
import { useAppSelector } from '../../app/store';

export const ChatPage: React.FC = () => {
  const appTitle = import.meta.env.VITE_APP_TITLE;
  document.title = `Наш чат — ${appTitle}`;

  const accessToken = useAppSelector((state) => state.auth.accessToken);

  return (
    <div className="testing-page">
      <div className="testing-topbar">
        <div className="testing-topbar-left">
          <h2 className="testing-page-title">💬 Наш чат</h2>
        </div>
      </div>

      <div className="testing-content erp-v8-scrollbar">
        <div className="erp-tile">
          <CorporateChat
            getAccessToken={async () => {
              return accessToken;
              //     // Пример: берем токен из хранилища вашего основного приложения.
              //     // Если токен протух — здесь же вызываем ваш /api/auth/refresh с credentials: 'include'
              //     return await authService.getValidAccessToken();
            }}
          />
        </div>
      </div>
    </div>
  );
};
