import React, { useState } from 'react';
import { TabConfig, TabId } from '../../types/stash';
import { CurrencyTab } from '../Tabs/CurrencyTab';

const TABS: TabConfig[] = [
  { id: 'currency', label: 'Currency', color: '#c58b2b' },
  { id: 'fragment', label: 'Fragment', color: '#9b30ff' },
  { id: 'maps', label: 'Maps', color: '#b22222' },
  { id: 'gem', label: 'Gem', color: '#2e8b57' },
  { id: 'unique', label: 'Unique', color: '#af4425' }
];

export const StashContainer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('currency');

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#0a0a0a',
        border: '2px solid #262626',
        borderRadius: '8px',
        padding: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.8)',
        boxSizing: 'border-box'
      }}
    >
      {/* Шапка з вкладками */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
          marginBottom: '12px',
          borderBottom: '1px solid #262626',
          paddingBottom: '8px'
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                backgroundColor: isActive ? tab.color : '#1e1e1e',
                color: isActive ? '#fff' : '#888',
                border: `1px solid ${isActive ? tab.color : '#333'}`,
                padding: '6px 14px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: isActive ? 'bold' : 'normal',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Вміст активної вкладки */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {activeTab === 'currency' ? (
          <CurrencyTab />
        ) : (
          <div style={{ padding: '30px', color: '#666', textAlign: 'center' }}>
            Вкладка <strong>{activeTab}</strong> в розробці...
          </div>
        )}
      </div>
    </div>
  );
};