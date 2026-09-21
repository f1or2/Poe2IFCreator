import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TabConfig, TabId } from '../../types/stash';
import { CurrencyTab } from '../Tabs/CurrencyTab';
import { BreachTab } from '../Tabs/BreachTab';
import { AbyssalTab } from '../Tabs/AbyssalTab';
import { RitualTab } from '../Tabs/RitualTab';
import { DeliriumTab } from '../Tabs/DeliriumTab';
import { ExpeditionTab } from '../Tabs/ExpeditionTab';
import { RunesTab } from '../Tabs/RunesTab';

import './StashContainer.css';

const TABS: TabConfig[] = [
  { id: 'Currency', label: 'stashContainer.tabCurrency', color: '#c58b2b' },
  { id: 'Breach', label: 'stashContainer.tabBreach', color: '#6816b6' },
  { id: 'Abyss', label: 'stashContainer.tabAbyss', color: '#0a7c1d' },
  { id: 'Ritual', label: 'stashContainer.tabRitual', color: '#7e3d1ffb'},
  { id: 'Delirium', label: 'stashContainer.tabDelirium', color: '#a7babbfb'},
  { id: 'Expedition', label: 'stashContainer.tabExpedition', color: '#6e7575fb'},
  { id: 'Runes', label: 'stashContainer.tabRunes', color: '#0b9cdffb'}
];

export const StashContainer: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('Currency');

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
              {t(tab.label)}
            </button>
          );
        })}
      </div>

      {/* Вміст активної вкладки */}
      <div className="stash-content-area">
        {activeTab === 'Currency' ? (
          <CurrencyTab />
        ) : activeTab === 'Breach' ? (
          <BreachTab />
        ) : activeTab === 'Abyss' ? (
          <AbyssalTab />
        ) : activeTab === 'Ritual' ? (
          <RitualTab />
        ) : activeTab === 'Delirium' ? (
          <DeliriumTab />
        ) : activeTab === 'Expedition' ? (
          <ExpeditionTab />
        ) : activeTab === 'Runes' ? (
          <RunesTab />
        ) : (
          <div className="stash-placeholder-message">
            {t('stashContainer.inDevelopment', { tab: activeTab })}
          </div>
        )}
      </div>
    </div>
  );
};