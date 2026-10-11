import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { TabConfig, TabId } from '../../types/stash';
import { CurrencyTab } from '../Tabs/CurrencyTab';
import { BreachTab } from '../Tabs/BreachTab';
import { AbyssalTab } from '../Tabs/AbyssalTab';
import { RitualTab } from '../Tabs/RitualTab';
import { DeliriumTab } from '../Tabs/DeliriumTab';
import { ExpeditionTab } from '../Tabs/ExpeditionTab';
import { RunesTab } from '../Tabs/RunesTab';
import { UltimatumTab } from '../Tabs/UltimatumTab'
import { EssenceTab } from '../Tabs/EssenceTab';
import { SekhemaTab } from '../Tabs/SekhemaTab';

import './StashContainer.css';

const TABS: TabConfig[] = [
  { id: 'Currency', label: 'stashContainer.tabCurrency', color: '#c58b2b' },
  { id: 'Breach', label: 'stashContainer.tabBreach', color: '#6816b6' },
  { id: 'Abyss', label: 'stashContainer.tabAbyss', color: '#0a7c1d' },
  { id: 'Ritual', label: 'stashContainer.tabRitual', color: '#7e3d1ffb'},
  { id: 'Delirium', label: 'stashContainer.tabDelirium', color: '#a7babbfb'},
  { id: 'Expedition', label: 'stashContainer.tabExpedition', color: '#6e7575fb'},
  { id: 'Runes', label: 'stashContainer.tabRunes', color: '#0b9cdffb'},
  { id: 'Ultimatum', label: 'stashContainer.tabUltimatum', color: '#ee4410fb'},
  { id: 'Essence', label: 'stashContainer.tabEssence', color: '#3d79e7' },
  { id: 'Sekhema', label: 'stashContainer.tabSekhemas', color: '#8b4513' }
];

export const StashContainer: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('Currency');
  
  // Реф для доступу до контейнера вкладок
  const tabsRef = useRef<HTMLDivElement>(null);
  // Перехоплюємо скрол коліщатком миші для горизонтальної прокрутки
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      const isScrollable = el.scrollWidth > el.clientWidth;
      
      if (isScrollable && e.deltaY !== 0) {
        e.preventDefault(); // Забороняємо стандартний вертикальний скрол сторінки
        el.scrollLeft += e.deltaY; // Рухаємо табки по горизонталі
      }
    };
    // { passive: false } обов'язково, інакше preventDefault() не спрацює
    el.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <div className="stash-container">
      {/* Шапка з вкладками (додано ref) */}
      <div className="stash-header-tabs" ref={tabsRef}>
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
        ) : activeTab === 'Ultimatum' ? (
          <UltimatumTab />
        ) : activeTab === 'Essence' ? (
          <EssenceTab />
        ) : activeTab === 'Sekhema' ? (
          <SekhemaTab />
        ) : (
          <div className="stash-placeholder-message">
            {t('stashContainer.inDevelopment', { tab: activeTab })}
          </div>
        )}
      </div>
    </div>
  );
};