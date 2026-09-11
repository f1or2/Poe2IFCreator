import React, { useState } from 'react';
import { TabConfig, TabId } from '../../types/stash';
import { CurrencyTab } from '../Tabs/CurrencyTab';
import { BreachTab } from '../Tabs/BreachTab';
import { Slot } from './Slot';
import './StashContainer.css';

const TABS: TabConfig[] = [
  { id: 'currency', label: 'Currency', color: '#c58b2b' },
  { id: 'Breach', label: 'Breach', color: '#6816b6' },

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
        ) : activeTab === 'Breach' ? (
          <BreachTab />
        ) : (
          <div className="stash-placeholder-message">
            Вкладка <strong>{activeTab}</strong> в розробці...
          </div>
        )}
      </div>
    </div>
  );
};