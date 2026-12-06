import React, { useEffect, useMemo, useState, type JSX } from 'react'
import { useTranslation } from 'react-i18next'
import { useItemsDbStore } from '../Store/useItemsDbStore'
import { usePricesDbStore } from '../Store/usePricesDbStore'
import { useStore } from '../Store/useStore'
import type { GeneratedTagSpec } from '../Store/useStore'
import { getLinkedItemIds } from '../utils/uniqueBaseHelper'
import './AutoFilterWizardModal.css'

type WizardMode = 'global' | 'byGroup'
type ThresholdCurrency = 'divine' | 'exalted' | 'chaos'
type UnpricedBehavior = 'lowest' | 'skip'

interface TierConfig {
  id: string
  label: string
  minDivine: number
}

interface AutoFilterWizardModalProps {
  isOpen: boolean
  onClose: () => void
}

const DEFAULT_TIERS: TierConfig[] = [
  { id: 't0', label: 'T0', minDivine: 10 },
  { id: 't1', label: 'T1', minDivine: 1 },
  { id: 't2', label: 'T2', minDivine: 0.1 },
  { id: 't3', label: 'T3', minDivine: 0 }
]

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

function currencySuffix(currency: ThresholdCurrency): string {
  if (currency === 'exalted') return 'Exalted'
  if (currency === 'chaos') return 'Chaos'
  return 'Divine'
}

export const AutoFilterWizardModal: React.FC<AutoFilterWizardModalProps> = ({
  isOpen,
  onClose
}): JSX.Element | null => {
  const { t } = useTranslation()
  const dbItems = useItemsDbStore((s) => s.items)
  const priceItems = usePricesDbStore((s) => s.items)
  const priceEntriesByName = usePricesDbStore((s) => s.byName)
  const rates = usePricesDbStore((s) => s.rates)
  const loadPrices = usePricesDbStore((s) => s.loadPrices)
  const startPriceScraper = usePricesDbStore((s) => s.startPriceScraper)
  const isScrapingPrices = usePricesDbStore((s) => s.isScrapingPrices)
  const progressPercent = usePricesDbStore((s) => s.progressPercent)
  const statusMessage = usePricesDbStore((s) => s.statusMessage)
  const lastError = usePricesDbStore((s) => s.lastError)
  const storeStyles = useStore((s) => s.styles)
  const storeTags = useStore((s) => s.tags)
  const applyGeneratedTags = useStore((s) => s.applyGeneratedTags)

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [mode, setMode] = useState<WizardMode>('global')
  const [currency, setCurrency] = useState<ThresholdCurrency>('divine')
  const [tiers, setTiers] = useState<TierConfig[]>(DEFAULT_TIERS)
  const [unpricedBehavior, setUnpricedBehavior] = useState<UnpricedBehavior>('lowest')
  const [preserveManualChanges, setPreserveManualChanges] = useState<boolean>(true)
  const [customGroups, setCustomGroups] = useState<string[] | null>(null)

  useEffect(() => {
    if (isOpen) {
      void loadPrices()
    }
  }, [isOpen, loadPrices])

  const getItemPriceDivine = useMemo(() => {
    return (itemName: string): number | undefined => {
      const linked = getLinkedItemIds(itemName)
      let maxPrice: number | undefined

      const considerPrice = (price: number | null | undefined): void => {
        if (typeof price === 'number' && Number.isFinite(price)) {
          if (maxPrice === undefined || price > maxPrice) {
            maxPrice = price
          }
        }
      }

      for (const candidate of linked) {
        const entry = priceEntriesByName[normalizeName(candidate)]
        if (entry) {
          considerPrice(entry.divinePrice)
        }
      }

      if (maxPrice !== undefined) {
        return maxPrice
      }

      for (const candidate of linked) {
        const normCandidate = normalizeName(candidate)
        for (const p of priceItems) {
          const pName = normalizeName(p.name)
          if (pName && (normCandidate === pName || normCandidate.startsWith(`${pName} `))) {
            considerPrice(p.divinePrice)
          }
        }
      }

      return maxPrice
    }
  }, [priceEntriesByName, priceItems])

  const manualItemNames = useMemo(() => {
    const set = new Set<string>()
    for (const [itemName, style] of Object.entries(storeStyles)) {
      if (style && Object.keys(style).length > 0) {
        set.add(normalizeName(itemName))
      }
    }
    for (const [tagId, tag] of Object.entries(storeTags)) {
      if (tagId.startsWith('auto_tag_')) continue
      if (Array.isArray(tag?.items)) {
        for (const itemName of tag.items) {
          set.add(normalizeName(itemName))
        }
      }
    }
    return set
  }, [storeStyles, storeTags])

  const availableGroups = useMemo(() => {
    const set = new Set<string>()
    for (const item of dbItems) {
      const grp = (item.group || item.categoryId || '').trim()
      if (grp) set.add(grp)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [dbItems])

  const defaultGroups = useMemo(() => {
    const preferred = availableGroups.filter((g) =>
      ['currency', 'breach', 'delirium', 'expedition', 'ritual', 'essences'].some((k) =>
        g.toLowerCase().includes(k)
      )
    )
    return preferred.length > 0 ? preferred : availableGroups.slice(0, 6)
  }, [availableGroups])

  const selectedGroups = customGroups ?? defaultGroups

  const exRate = rates.divineToExalted && rates.divineToExalted > 0 ? rates.divineToExalted : 1
  const chaosRate = rates.divineToChaos && rates.divineToChaos > 0 ? rates.divineToChaos : 1

  const getRateForCurrency = (curr: ThresholdCurrency): number => {
    if (curr === 'exalted') return exRate
    if (curr === 'chaos') return chaosRate
    return 1
  }

  const toDivineFromInput = (val: number): number => {
    if (!Number.isFinite(val) || val < 0) return 0
    const rate = getRateForCurrency(currency)
    return currency === 'divine' ? val : val / rate
  }

  const fromDivineToInput = (divineVal: number): string => {
    const rate = getRateForCurrency(currency)
    const converted = currency === 'divine' ? divineVal : divineVal * rate
    const decimals = currency === 'divine' ? 3 : 2
    return Number(converted.toFixed(decimals)).toString()
  }

  const handleTierThresholdChange = (tierId: string, rawValue: string): void => {
    const parsed = parseFloat(rawValue)
    const divineVal = Number.isFinite(parsed) && parsed >= 0 ? toDivineFromInput(parsed) : 0
    setTiers((prev) => prev.map((t) => (t.id === tierId ? { ...t, minDivine: divineVal } : t)))
  }

  const handleAddTier = (): void => {
    setTiers((prev) => {
      const nextIdx = prev.length
      return [
        ...prev,
        {
          id: `t_${Date.now()}_${nextIdx}`,
          label: `T${nextIdx}`,
          minDivine: 0
        }
      ]
    })
  }

  const handleRemoveTier = (tierId: string): void => {
    setTiers((prev) => {
      if (prev.length <= 1) return prev
      return prev.filter((t) => t.id !== tierId).map((t, idx) => ({ ...t, label: `T${idx}` }))
    })
  }

  const toggleGroupSelection = (group: string): void => {
    const base = customGroups ?? defaultGroups
    const next = base.includes(group) ? base.filter((g) => g !== group) : [...base, group]
    setCustomGroups(next)
  }

  const selectAllGroups = (): void => {
    setCustomGroups([...availableGroups])
  }

  const clearAllGroups = (): void => {
    setCustomGroups([])
  }

  const { previewTags, skippedManualCount } = useMemo(() => {
    const sortedTiers = [...tiers].sort((a, b) => b.minDivine - a.minDivine)
    const lowestTier = sortedTiers[sortedTiers.length - 1]
    const result: GeneratedTagSpec[] = []
    let skipped = 0

    const assignItemsToTiers = (
      pool: typeof dbItems,
      namePrefix: string,
      categoryLabel?: string
    ): void => {
      const buckets: Record<string, string[]> = {}
      sortedTiers.forEach((tier) => {
        buckets[tier.id] = []
      })
      const unpricedItems: string[] = []

      for (const item of pool) {
        const key = normalizeName(item.name)
        if (preserveManualChanges && manualItemNames.has(key)) {
          skipped += 1
          continue
        }

        const priceDivine = getItemPriceDivine(item.name)
        if (typeof priceDivine !== 'number') {
          unpricedItems.push(item.name)
          continue
        }

        const matchedTier = sortedTiers.find((tier) => priceDivine >= tier.minDivine) || lowestTier
        if (matchedTier) {
          buckets[matchedTier.id].push(item.name)
        }
      }

      if (unpricedItems.length > 0 && unpricedBehavior === 'lowest' && lowestTier) {
        buckets[lowestTier.id].push(...unpricedItems)
      }

      sortedTiers.forEach((tier) => {
        const list = buckets[tier.id]
        if (list.length > 0) {
          const tagName = namePrefix ? `${namePrefix} ${tier.label}` : tier.label
          result.push({
            name: tagName,
            category: categoryLabel,
            items: list,
            style: {}
          })
        }
      })
    }

    if (mode === 'global') {
      assignItemsToTiers(dbItems, '')
    } else {
      if (selectedGroups.length === 0) return { previewTags: [], skippedManualCount: 0 }
      selectedGroups.forEach((grp) => {
        const groupPool = dbItems.filter(
          (i) => ((i.group || i.categoryId || '').trim() || 'Custom') === grp
        )
        assignItemsToTiers(groupPool, grp, grp)
      })
    }

    return { previewTags: result, skippedManualCount: skipped }
  }, [
    dbItems,
    getItemPriceDivine,
    tiers,
    unpricedBehavior,
    mode,
    selectedGroups,
    preserveManualChanges,
    manualItemNames
  ])

  const totalMatchedItems = useMemo(
    () => previewTags.reduce((acc, tag) => acc + tag.items.length, 0),
    [previewTags]
  )

  if (!isOpen) return null

  const handleApply = (): void => {
    applyGeneratedTags(previewTags, { preserveManualChanges })
    onClose()
  }

  return (
    <div className="wizard-backdrop">
      <div className="wizard-modal">
        <div className="wizard-header">
          <div>
            <div className="wizard-title-row">
              <span className="wizard-title">⚡ {t('autoWizard.title')}</span>
              <span className="wizard-step-label">• {t('autoWizard.stepLabel', { step })}</span>
            </div>

            <div className="wizard-meta">
              <div>
                {t('autoWizard.pricesInDb')} <strong>{priceItems.length}</strong>
              </div>
              {(rates.divineToExalted || rates.divineToChaos) && (
                <ul className="wizard-rates-list">
                  {rates.divineToExalted ? (
                    <li className="wizard-rate-item">1 Divine = {rates.divineToExalted} Exalted</li>
                  ) : null}
                  {rates.divineToChaos ? (
                    <li className="wizard-rate-item">1 Divine = {rates.divineToChaos} Chaos</li>
                  ) : null}
                </ul>
              )}
              {isScrapingPrices ? (
                <div className="wizard-progress-box">
                  <div className="wizard-progress-header">
                    <span>⏳ {statusMessage || t('autoWizard.parsingPrices')}</span>
                    <strong>{progressPercent}%</strong>
                  </div>
                  <div className="wizard-progress-track">
                    <div
                      className="wizard-progress-fill"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              ) : null}
              {lastError ? <div className="wizard-error-text">⚠️ {lastError}</div> : null}
            </div>
          </div>

          <div className="wizard-header-actions">
            <button
              type="button"
              onClick={() => void startPriceScraper()}
              disabled={isScrapingPrices}
              className="app-btn"
            >
              {isScrapingPrices
                ? `⏳ ${progressPercent}%`
                : `💲 ${t('autoWizard.updatePricesBtn')}`}
            </button>
            <button type="button" onClick={onClose} className="app-btn">
              ✕
            </button>
          </div>
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <>
              <div className="wizard-section-label">{t('autoWizard.step1Label')}</div>

              <label className={`wizard-mode-card ${mode === 'global' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="wizardMode"
                  checked={mode === 'global'}
                  onChange={() => setMode('global')}
                />
                <div>
                  <div className="wizard-mode-title">{t('autoWizard.modeGlobalTitle')}</div>
                  <div className="wizard-mode-desc">{t('autoWizard.modeGlobalDesc')}</div>
                </div>
              </label>

              <label className={`wizard-mode-card ${mode === 'byGroup' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="wizardMode"
                  checked={mode === 'byGroup'}
                  onChange={() => setMode('byGroup')}
                />
                <div>
                  <div className="wizard-mode-title">{t('autoWizard.modeByGroupTitle')}</div>
                  <div className="wizard-mode-desc">{t('autoWizard.modeByGroupDesc')}</div>
                </div>
              </label>

              {mode === 'byGroup' && (
                <div className="wizard-groups-box">
                  <div className="wizard-groups-header">
                    <div className="wizard-groups-title">
                      {t('autoWizard.groupsTitle', {
                        selected: selectedGroups.length,
                        total: availableGroups.length
                      })}
                    </div>
                    <div className="wizard-groups-actions">
                      <button type="button" onClick={selectAllGroups} className="wizard-mini-btn">
                        {t('autoWizard.selectAll')}
                      </button>
                      <button type="button" onClick={clearAllGroups} className="wizard-mini-btn">
                        {t('autoWizard.clearSelection')}
                      </button>
                    </div>
                  </div>
                  <div className="wizard-groups-list">
                    {availableGroups.map((grp) => {
                      const active = selectedGroups.includes(grp)
                      return (
                        <button
                          key={grp}
                          type="button"
                          onClick={() => toggleGroupSelection(grp)}
                          className={`wizard-group-chip ${active ? 'active' : ''}`}
                        >
                          <span className="wizard-chip-check">✓</span>
                          <span>{grp}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div className="wizard-step2-top">
                <span className="wizard-section-label">{t('autoWizard.step2Label')}</span>
                <div className="wizard-currency-group">
                  {(['divine', 'exalted', 'chaos'] as ThresholdCurrency[]).map((curr) => {
                    const active = currency === curr
                    return (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => setCurrency(curr)}
                        className={`wizard-currency-btn ${active ? 'active' : ''}`}
                      >
                        {currencySuffix(curr)}
                      </button>
                    )
                  })}
                </div>
              </div>

              {tiers.map((tier) => (
                <div key={tier.id} className="wizard-tier-row">
                  <span className="wizard-tier-label">{tier.label}</span>

                  <div className="wizard-tier-controls">
                    <span className="wizard-tier-prefix">{t('autoWizard.fromPrefix')}</span>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={fromDivineToInput(tier.minDivine)}
                      onChange={(e) => handleTierThresholdChange(tier.id, e.target.value)}
                      className="wizard-tier-input"
                    />
                    <span className="wizard-tier-currency">{currencySuffix(currency)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTier(tier.id)}
                      disabled={tiers.length <= 1}
                      className="wizard-tier-remove-btn"
                      title={t('autoWizard.removeTierTooltip')}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              <button type="button" onClick={handleAddTier} className="wizard-add-tier-btn">
                {t('autoWizard.addTierBtn')}
              </button>

              <div className="wizard-unpriced-box">
                <div className="wizard-groups-title">{t('autoWizard.unpricedTitle')}</div>
                <select
                  value={unpricedBehavior}
                  onChange={(e) => setUnpricedBehavior(e.target.value as UnpricedBehavior)}
                  className="wizard-select"
                >
                  <option value="lowest">{t('autoWizard.unpricedLowest')}</option>
                  <option value="skip">{t('autoWizard.unpricedSkip')}</option>
                </select>

                <label className="wizard-checkbox-row">
                  <input
                    type="checkbox"
                    checked={preserveManualChanges}
                    onChange={(e) => setPreserveManualChanges(e.target.checked)}
                  />
                  {t('autoWizard.preserveManual')}
                </label>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="wizard-preview-summary">
                {t('autoWizard.previewTagsCount')} <strong>{previewTags.length}</strong> •{' '}
                {t('autoWizard.previewItemsCount')} <strong>{totalMatchedItems}</strong>
                {preserveManualChanges && skippedManualCount > 0 ? (
                  <span>
                    {' '}
                    - {t('autoWizard.previewSkippedManual')} <strong>{skippedManualCount}</strong>
                  </span>
                ) : null}
              </div>

              {previewTags.length === 0 ? (
                <div className="wizard-preview-empty">{t('autoWizard.previewEmpty')}</div>
              ) : (
                <div className="wizard-preview-list">
                  {previewTags.map((tag) => (
                    <div key={tag.name} className="wizard-preview-item">
                      <span className="wizard-preview-name">{tag.name}</span>
                      <span className="wizard-preview-count">
                        {t('autoWizard.itemsCount', { count: tag.items.length })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="wizard-footer">
          <button
            type="button"
            onClick={() => (step === 1 ? onClose() : setStep((s) => (s - 1) as 1 | 2 | 3))}
            className="app-btn"
          >
            {step === 1 ? t('autoWizard.cancelBtn') : t('autoWizard.backBtn')}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
              className="app-btn app-btn-primary"
            >
              {t('autoWizard.nextBtn')}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleApply}
              disabled={previewTags.length === 0}
              className="app-btn app-btn-primary"
            >
              {t('autoWizard.applyBtn')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
