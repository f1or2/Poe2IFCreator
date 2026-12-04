import React, { useState, useRef, useEffect, useMemo } from 'react'
import { SearchContext } from '../../context/SearchContext'
import { useTranslation } from 'react-i18next'
import { TabConfig, TabGroupConfig, TabGroupId, TabId } from '../../types/stash'
import { ItemRecord } from '../../types/Item'
import { useItemsDbStore } from '../../Store/useItemsDbStore'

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
import { ConquerorsTab } from '../Tabs/ConquerorsTab'
import { LineageTab } from '../Tabs/LineageTab'
import { UniqueTab } from '../Tabs/UniqueTab'
import { BaseTab } from '../Tabs/BaseTab'
import { WaystonesTab } from '../Tabs/WaystonesTab'
import { UncutGemsTab } from '../Tabs/UncutGemsTab'
import { GeneralTab } from '../Tabs/GeneralTab'
import { GLOBAL_RULES, getGlobalRuleLabel } from '../../utils/globalRulesConfig'

import './StashContainer.css'

const TAB_GROUPS: TabGroupConfig[] = [
  {
    id: 'currency',
    label: 'stashContainer.groupCurrency',
    color: '#c58b2b',
    tabs: [
      { id: 'Currency', label: 'stashContainer.tabCurrency', color: '#c58b2b' },
      { id: 'Runes', label: 'stashContainer.tabRunes', color: '#0b9cdffb' }
    ]
  },
  {
    id: 'leagues',
    label: 'stashContainer.groupLeagues',
    color: '#6816b6',
    tabs: [
      { id: 'Breach', label: 'stashContainer.tabBreach', color: '#6816b6' },
      { id: 'Abyss', label: 'stashContainer.tabAbyss', color: '#0a7c1d' },
      { id: 'Ritual', label: 'stashContainer.tabRitual', color: '#7e3d1ffb' },
      { id: 'Delirium', label: 'stashContainer.tabDelirium', color: '#a7babbfb' },
      { id: 'Expedition', label: 'stashContainer.tabExpedition', color: '#6e7575fb' },
      { id: 'Essence', label: 'stashContainer.tabEssence', color: '#3d79e7' },
      { id: 'Temple', label: 'stashContainer.tabTemple', color: '#8b0000' },
      { id: 'Conquerors', label: 'stashContainer.tabConquerors', color: '#b91c1c' }
    ]
  },
  {
    id: 'trials',
    label: 'stashContainer.groupTrials',
    color: '#c85a17',
    tabs: [
      { id: 'Sekhema', label: 'stashContainer.tabSekhemas', color: '#8b4513' },
      { id: 'Ultimatum', label: 'stashContainer.tabUltimatum', color: '#ee4410fb' }
    ]
  },
  {
    id: 'endgame',
    label: 'stashContainer.groupEndgame',
    color: '#8b2626',
    tabs: [
      { id: 'Waystone', label: 'stashContainer.tabWaystone', color: '#8b0000' },
      { id: 'Base Pinnacle Keys', label: 'stashContainer.tabBasePinnacleKeys', color: '#4d3f35' },
      { id: 'Lineage', label: 'stashContainer.tabLineage', color: '#853917bd' }
    ]
  },
  {
    id: 'items',
    label: 'stashContainer.groupItems',
    color: '#af6025',
    tabs: [
      { id: 'Base', label: 'stashContainer.tabBase', color: '#a19191' },
      { id: 'Unique', label: 'stashContainer.tabUnique', color: '#af6025' },
      { id: 'Uncut Gems', label: 'stashContainer.tabGems', color: '#25a8d0' }
    ]
  },
  {
    id: 'general',
    label: 'stashContainer.groupGeneral',
    color: '#4e7a6b',
    tabs: [{ id: 'General', label: 'stashContainer.tabGeneral', color: '#4e7a6b' }]
  }
]

const ALL_TABS: TabConfig[] = TAB_GROUPS.flatMap((group) => group.tabs)

const TAB_COMPONENTS: Record<TabId, React.ComponentType> = {
  General: GeneralTab,
  Currency: CurrencyTab,
  Breach: BreachTab,
  Abyss: AbyssalTab,
  Ritual: RitualTab,
  Delirium: DeliriumTab,
  Expedition: ExpeditionTab,
  Runes: RunesTab,
  Ultimatum: UltimatumTab,
  Essence: EssenceTab,
  Sekhema: SekhemaTab,
  'Base Pinnacle Keys': BaseFragmentTab,
  Temple: TempleTab,
  Conquerors: ConquerorsTab,
  Lineage: LineageTab,
  Unique: UniqueTab,
  Base: BaseTab,
  Waystone: WaystonesTab,
  'Uncut Gems': UncutGemsTab
}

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
  if (category === 'conquerors' || group.includes('conquerors')) {
    targetTabs.push('Conquerors')
  }
  if (category === 'currency' && !group.includes('essence') && !group.includes('conquerors')) {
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
  for (const tab of ALL_TABS) {
    if (tab.id.toLowerCase() === category && !targetTabs.includes(tab.id)) {
      targetTabs.push(tab.id)
    }
  }

  return targetTabs
}

export const StashContainer: React.FC = () => {
  const { t } = useTranslation()
  const allItems = useItemsDbStore((s) => s.items)
  const isLoadingDb = useItemsDbStore((s) => s.isLoading)
  const isScraping = useItemsDbStore((s) => s.isScraping)
  const startScraper = useItemsDbStore((s) => s.startScraper)

  const [activeGroupId, setActiveGroupId] = useState<TabGroupId>('currency')
  const [activeTab, setActiveTab] = useState<TabId>('Currency')
  const [lastTabByGroup, setLastTabByGroup] = useState<Record<TabGroupId, TabId>>({
    general: 'General',
    currency: 'Currency',
    leagues: 'Breach',
    trials: 'Sekhema',
    endgame: 'Waystone',
    items: 'Base'
  })
  const [searchQuery, setSearchQuery] = useState('')

  const subTabsRef = useRef<HTMLDivElement>(null)

  const activeGroup = useMemo(
    () => TAB_GROUPS.find((g) => g.id === activeGroupId) || TAB_GROUPS[0],
    [activeGroupId]
  )

  const matchingTabs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return new Set<TabId>()

    const matches = new Set<TabId>()

    for (const item of allItems) {
      const name = (item.name || item.id || '').toLowerCase()
      if (name.includes(query)) {
        const itemTabs = getItemTabs(item)
        for (const tabId of itemTabs) {
          matches.add(tabId)
        }
      }
    }

    for (const rule of GLOBAL_RULES) {
      const label = getGlobalRuleLabel(rule, t).toLowerCase()
      const desc = rule.descKey ? t(rule.descKey, { defaultValue: '' }).toLowerCase() : ''
      if (
        label.includes(query) ||
        desc.includes(query) ||
        rule.rulePreview.toLowerCase().includes(query)
      ) {
        matches.add('General')
        break
      }
    }

    return matches
  }, [searchQuery, allItems, t])

  const matchingGroups = useMemo(() => {
    const matches = new Set<TabGroupId>()
    if (matchingTabs.size === 0) return matches

    for (const group of TAB_GROUPS) {
      if (group.tabs.some((tab) => matchingTabs.has(tab.id))) {
        matches.add(group.id)
      }
    }
    return matches
  }, [matchingTabs])

  const handleGroupSelect = (group: TabGroupConfig): void => {
    setActiveGroupId(group.id)

    const rememberedTab = lastTabByGroup[group.id]
    const targetTab =
      matchingTabs.size > 0 && !matchingTabs.has(rememberedTab)
        ? (group.tabs.find((tab) => matchingTabs.has(tab.id))?.id ?? rememberedTab)
        : rememberedTab

    setActiveTab(targetTab)
    setLastTabByGroup((prev) => ({ ...prev, [group.id]: targetTab }))
  }

  const handleSubTabSelect = (tabId: TabId): void => {
    setActiveTab(tabId)
    setLastTabByGroup((prev) => ({ ...prev, [activeGroupId]: tabId }))
  }

  useEffect(() => {
    const el = subTabsRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent): void => {
      if (e.deltaY !== 0) {
        e.preventDefault()
        el.scrollLeft += Math.sign(e.deltaY) * 50
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [activeGroupId])

  const ActiveTabComponent = TAB_COMPONENTS[activeTab]

  return (
    <div className="stash-container">
      <div className="stash-nav-bar">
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
            <button type="button" className="stash-search-clear" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>

        <div className="stash-header-tabs">
          {TAB_GROUPS.map((group) => {
            const isActive = activeGroupId === group.id
            const hasMatches = matchingGroups.has(group.id)

            return (
              <button
                key={group.id}
                type="button"
                onClick={() => handleGroupSelect(group)}
                className={`stash-tab-btn stash-group-btn ${isActive ? 'stash-tab-btn-active' : 'stash-tab-btn-inactive'} ${hasMatches && !isActive ? 'stash-tab-btn-match' : ''}`}
                style={
                  isActive ? { backgroundColor: group.color, borderColor: group.color } : undefined
                }
              >
                {t(group.label)}
                {hasMatches && !isActive && <span className="tab-match-dot" />}
              </button>
            )
          })}
        </div>
      </div>

      {activeGroup.tabs.length > 1 && (
        <div className="stash-subtabs-bar" ref={subTabsRef}>
          {activeGroup.tabs.map((tab) => {
            const isActive = activeTab === tab.id
            const hasMatches = matchingTabs.has(tab.id)

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSubTabSelect(tab.id)}
                className={`stash-subtab-btn ${isActive ? 'stash-subtab-btn-active' : 'stash-subtab-btn-inactive'} ${hasMatches && !isActive ? 'stash-tab-btn-match' : ''}`}
                style={isActive ? { borderBottomColor: tab.color, color: '#ffffff' } : undefined}
              >
                {t(tab.label)}
                {hasMatches && !isActive && <span className="tab-match-dot" />}
              </button>
            )
          })}
        </div>
      )}

      <SearchContext.Provider value={searchQuery}>
        <div className="stash-content-area">
          {!isLoadingDb && allItems.length === 0 && activeTab !== 'General' && (
            <div className="empty-db-banner">
              <span>
                {t('stashContainer.emptyDb', {
                  defaultValue: 'База предметів порожня. Завантажте дані з PoE2DB.'
                })}
              </span>
              <button
                type="button"
                className="app-btn app-btn-primary"
                disabled={isScraping}
                onClick={() => void startScraper()}
              >
                {isScraping ? '⏳ Парсинг...' : '🔄 Завантажити БД'}
              </button>
            </div>
          )}

          {ActiveTabComponent ? (
            <ActiveTabComponent />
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
