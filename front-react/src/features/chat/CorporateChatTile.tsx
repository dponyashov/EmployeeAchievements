import React, { useEffect, useRef, useState } from 'react';

// URL, по которому развернут ваш чат (Nginx)
const CHAT_SERVER_URL = import.meta.env.VITE_CHAT_HOST || 'http://localhost';

interface CorporateChatProps {
  // Ваша функция из основного приложения, возвращающая валидный access_token
  // (и при необходимости обновляющая его через HttpOnly refresh-cookie)
  getAccessToken: () => Promise<string | null>;
}

export const CorporateChat: React.FC<CorporateChatProps> = ({ getAccessToken }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let unmountWidget: (() => void) | undefined;
    let isCancelled = false;

    async function loadAndMountChat() {
      try {
        // 1. Загружаем скрипт виджета, если он еще не загружен на страницу
        if (!(window as any).EnterpriseChat) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = `${CHAT_SERVER_URL}/chat-widget.js`;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load chat widget'));
            document.head.appendChild(script);
          });
        }

        // 2. Монтируем чат внутрь DOM-элемента заглушки
        if (!isCancelled && containerRef.current && (window as any).EnterpriseChat) {
          unmountWidget = (window as any).EnterpriseChat.mount(containerRef.current, {
            apiUrl: CHAT_SERVER_URL,
            getAccessToken,
          });
        }
      } catch (err) {
        console.error('Ошибка загрузки корпоративного чата:', err);
        if (!isCancelled) setError(true);
      }
    }

    loadAndMountChat();

    return () => {
      isCancelled = true;
      if (unmountWidget) unmountWidget();
    };
  }, [getAccessToken]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* <div className="erp-tile-title">Корпоративный мессенджер «Наш чат»</div> */}

      {error ? (
        <div className="erp-tile-info" style={{ color: '#dc2626' }}>
          Сервис корпоративного чата временно недоступен.
        </div>
      ) : (
        /* Контейнер вместо текста заглушки — задайте нужную высоту под вашу сетку ERP */
        <div
          ref={containerRef}
          style={{ flex: 1, minHeight: '600px', marginTop: '12px' }}
        />
      )}
    </div>
  );
};
