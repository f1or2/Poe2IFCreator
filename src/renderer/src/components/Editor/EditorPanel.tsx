// src/renderer/src/components/Editor/EditorPanel.tsx
import React, { useState } from 'react';

type EditorTabId = 'settings' | 'simulation';

export const EditorPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('settings');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      {/* Шапка з вкладками (Налаштування / Симуляція) */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #262626', paddingBottom: '8px' }}>
        <button
          onClick={() => setActiveTab('settings')}
          style={{
            padding: '8px 16px',
            backgroundColor: activeTab === 'settings' ? '#2a2a2a' : 'transparent',
            color: activeTab === 'settings' ? '#fff' : '#888',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          ⚙️ Налаштування стилю
        </button>
        <button
          onClick={() => setActiveTab('simulation')}
          style={{
            padding: '8px 16px',
            backgroundColor: activeTab === 'simulation' ? '#2a2a2a' : 'transparent',
            color: activeTab === 'simulation' ? '#fff' : '#888',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          👁️ Симуляція дропу
        </button>
      </div>

      {/* Робоча область правої панелі */}
      <div style={{ flex: 1, backgroundColor: '#141414', borderRadius: '8px', padding: '16px', border: '1px solid #262626' }}>
        {activeTab === 'settings' ? (
          <div>
             <h3 style={{ margin: '0 0 16px 0', color: '#ccc' }}>Візуальний редактор</h3>
             <p style={{ color: '#666' }}>Тут будуть повзунки RGB, вибір рамок, фону та налаштування синтезованих звуків.</p>
          </div>
        ) : (
          <div>
             <h3 style={{ margin: '0 0 16px 0', color: '#ccc' }}>Тест на землі</h3>
             <p style={{ color: '#666' }}>Тут відмалюємо табличку луту на темному фоні та додамо кнопку відтворення звуку.</p>
          </div>
        )}
      </div>

    </div>
  );
};