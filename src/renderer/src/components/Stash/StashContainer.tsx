import React, { useState } from 'react';
import { TabConfig, TabId } from '../../types/stash';
import { CurrencyTab } from '../Tabs/CurrencyTab';
import { FragmentsTab } from '../Tabs/FragmentsTab';
import './StashContainer.css';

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
    <div className="stash-container">
      {/* Шапка з вкладками */}
      <div className="stash-header-tabs">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`stash-tab-btn ${isActive ? 'stash-tab-btn-active' : 'stash-tab-btn-inactive'}`}
              style={isActive ? { backgroundColor: tab.color, borderColor: tab.color } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Вміст активної вкладки */}
      <div className="stash-content-area">
        {activeTab === 'currency' ? (
          <CurrencyTab />
        ) : activeTab === 'fragment' ? (
          <FragmentsTab />
        ) : (
          <div className="stash-placeholder-message">
            Вкладка <strong>{activeTab}</strong> в розробці...
          </div>
        )}
      </div>
    </div>
  );
};