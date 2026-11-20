import React, { useState, useRef, useEffect, useMemo, createContext, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { TabConfig, TabId } from '../../types/stash'
import { ItemRecord } from '../../types/Item'
import itemsData from '../../../../data/itemsDb.json'

import { CurrencyTab } from '../Tabs/CurrencyTab'
import { BreachTab } from '../Tabs/BreachTab'
import { AbyssalTab } from '../Tabs/AbyssalTab'
import { RitualTab } from '../Tabs/RitualTab'
import { DeliriumTab } from '../Tabs/DeliriumTab'
import { ExpeditionTab } from '../Tabs/ExpeditionTab'
import { RunesTab } from '../Tabs/RunesTab'
import { UltimatumTab } from '../Tabs/UltimatumTab'
import { EssenceTab } from '../Tabs/EssenceTab'
import { SekhemaTab } from '../Tabs/SekhemaTab'
import { BaseFragmentTab } from '../Tabs/BaseFragmentTab'
import { TempleTab } from '../Tabs/TempleTab'
import { LineageTab } from '../Tabs/LineageTab'
import { UniqueTab } from '../Tabs/UniqueTab'
import { BaseTab } from '../Tabs/BaseTab'
import { WaystonesTab } from '../Tabs/WaystonesTab'
import { UncutGemsTab } from '../Tabs/UncutGemsTab'

import './StashContainer.css'

// Експортуємо контекст та хук пошуку для використання в StashSection
export const SearchContext = createContext<string>('')
export const useSearchQuery = () => useContext(SearchContext)

const TABS: TabConfig[] = [
  { id: 'Currency', label: 'stashContainer.tabCurrency', color: '#c58b2b' },
  { id: 'Breach', label: 'stashContainer.tabBreach', color: '#6816b6' },
  { id: 'Abyss', label: 'stashContainer.tabAbyss', color: '#0a7c1d' },
  { id: 'Ritual', label: 'stashContainer.tabRitual', color: '#7e3d1ffb' },
  { id: 'Delirium', label: 'stashContainer.tabDelirium', color: '#a7babbfb' },
  { id: 'Expedition', label: 'stashContainer.tabExpedition', color: '#6e7575fb' },
  { id: 'Runes', label: 'stashContainer.tabRunes', color: '#0b9cdffb' },
  { id: 'Ultimatum', label: 'stashContainer.tabUltimatum', color: '#ee4410fb' },
  { id: 'Essence', label: 'stashContainer.tabEssence', color: '#3d79e7' },
  { id: 'Sekhema', label: 'stashContainer.tabSekhemas', color: '#8b4513' },
  { id: 'Base Pinnacle Keys', label: 'stashContainer.tabBasePinnacleKeys', color: '#4d3f35' },
  { id: 'Temple', label: 'stashContainer.tabTemple', color: '#8b0000' },
  { id: 'Lineage', label: 'stashContainer.tabLineage', color: '#853917bd' },
  { id: 'Unique', label: 'stashContainer.tabUnique', color: '#af6025' },
  { id: 'Base', label: 'stashContainer.tabBase', color: '#a19191' },
  { id: 'Waystone', label: 'stashContainer.tabWaystone', color: '#8b0000' },
  { id: 'Uncut Gems', label: 'stashContainer.tabGems', color: '#25a8d0' }
]

export const StashContainer: React.FC = () => {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<TabId>('Currency')
  const [searchQuery, setSearchQuery] = useState('')

  const tabsRef = useRef<HTMLDivElement>(null)

  const getItemTabs = (item: ItemRecord): TabId[] => {
    const category = (item.categoryId || '').toLowerCase()
    const group = (item.group || '').toLowerCase()
    const targetTabs: TabId[] = []

    if (category === 'breach' || group.includes('breach')) {
      targetTabs.push('Breach')
    }
    if (category === 'essence' || group.includes('essence')) {
      targetTabs.push('Essence')
    }
    if (category === 'currency' && !group.includes('essence')) {
      targetTabs.push('Currency')
    }
    if (category === 'abyss' || category === 'abyssal' || group.includes('abyss')) {
      targetTabs.push('Abyss')
    }
    if (category === 'ritual' || group.includes('ritual')) {
      targetTabs.push('Ritual')
    }
    if (category === 'delirium' || group.includes('delirium')) {
      targetTabs.push('Delirium')
    }
    if (category === 'expedition' || group.includes('expedition')) {
      targetTabs.push('Expedition')
    }
    if (category === 'runes' || category === 'rune' || group.includes('rune')) {
      targetTabs.push('Runes')
    }
    if (category === 'ultimatum' || group.includes('ultimatum')) {
      targetTabs.push('Ultimatum')
    }

    if (category === 'sekhema' || group.includes('sekhema')) {
      targetTabs.push('Sekhema')
    }
    if (
      category === 'pinnacle keys' ||
      group.includes('the arbiter of ash') ||
      group.includes('the arbiter of divinity')
    ) {
      targetTabs.push('Base Pinnacle Keys')
    }
    if (group === 'base') {
      targetTabs.push('Base')
    }
    if (group === 'unique') {
      targetTabs.push('Unique')
    }
    if (category === 'lineage' || group.includes('lineage')) {
      targetTabs.push('Lineage')
    }
    if (category === 'temple' || group.includes('temple')) {
      targetTabs.push('Temple')
    }
    if (category === 'waystone') {
      targetTabs.push('Waystone')
    }
    if (category === 'uncut gem' || category === 'uncut gems') {
      targetTabs.push('Uncut Gems')
    }
    for (const tab of TABS) {
      if (tab.id.toLowerCase() === category && !targetTabs.includes(tab.id)) {
        targetTabs.push(tab.id)
      }
    }

    return targetTabs
  }

  // Підсвічування вкладок, у яких знайдено збіги
  const matchingTabs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return new Set<TabId>()

    const matches = new Set<TabId>()
    const allItems = itemsData as ItemRecord[]

    for (const item of allItems) {
      const name = (item.name || item.id || '').toLowerCase()
      if (name.includes(query)) {
        const itemTabs = getItemTabs(item)
        for (const tabId of itemTabs) {
          matches.add(tabId)
        }
      }
    }

    return matches
  }, [searchQuery])

  useEffect(() => {
    const el = tabsRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault() // Забороняємо сторінці смикатися вниз

        // Math.sign визначає напрямок (1 або -1).
        // 50 — це стабільний крок прокрутки у пікселях, який працюватиме на будь-якій миші.
        el.scrollLeft += Math.sign(e.deltaY) * 50
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  return (
    <div className="stash-container">
      {/* Навігаційна панель: пошук зліва, вкладки праворуч */}
      <div className="stash-nav-bar">
        {/* 1. Пошук перед вкладками */}
        <div className="stash-search-wrapper">
          <svg
            className="stash-search-icon"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 001.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 00-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 005.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
              fill="#a47d43"
            />
          </svg>
          <input
            type="text"
            className="stash-search-input"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="stash-search-clear" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>

        {/* 2. Контейнер вкладок */}
        <div className="stash-header-tabs" ref={tabsRef}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const hasMatches = matchingTabs.has(tab.id)

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`stash-tab-btn ${isActive ? 'stash-tab-btn-active' : 'stash-tab-btn-inactive'} ${hasMatches && !isActive ? 'stash-tab-btn-match' : ''}`}
                style={
                  isActive ? { backgroundColor: tab.color, borderColor: tab.color } : undefined
                }
              >
                {t(tab.label)}
                {hasMatches && !isActive && <span className="tab-match-dot" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Роздаємо searchQuery всім вкладеним компонентам без потреби в props */}
      <SearchContext.Provider value={searchQuery}>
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
          ) : activeTab === 'Base Pinnacle Keys' ? (
            <BaseFragmentTab />
          ) : activeTab === 'Temple' ? (
            <TempleTab />
          ) : activeTab === 'Lineage' ? (
            <LineageTab />
          ) : activeTab === 'Unique' ? (
            <UniqueTab />
          ) : activeTab === 'Base' ? (
            <BaseTab />
          ) : activeTab === 'Waystone' ? (
            <WaystonesTab />
          ) : activeTab === 'Uncut Gems' ? (
            <UncutGemsTab />
          ) : (
            <div className="stash-placeholder-message">
              {t('stashContainer.inDevelopment', { tab: activeTab })}
            </div>
          )}
        </div>
      </SearchContext.Provider>
    </div>
  )
}
