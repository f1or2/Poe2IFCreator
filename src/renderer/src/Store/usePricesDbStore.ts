import { create } from 'zustand'
import i18n from '../i18n'
import type { PriceDbEntry, PricesDbPayload, ScraperProgressEvent } from '../../../preload/index.d'

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

interface PricesDbState {
  items: PriceDbEntry[]
  byName: Record<string, PriceDbEntry>
  updatedAt: string | null
  rates: {
    divineToExalted: number | null
    divineToChaos: number | null
  }
  isLoading: boolean
  isScrapingPrices: boolean
  progressPercent: number
  statusMessage: string | null
  lastError: string | null
  loadPrices: () => Promise<void>
  startPriceScraper: () => Promise<{ ok: boolean; error?: string; count?: number }>
  cancelPriceScraper: () => Promise<boolean>
  handlePriceScraperEvent: (event: ScraperProgressEvent) => void
  getPriceByName: (name: string) => PriceDbEntry | undefined
}

function buildIndex(items: PriceDbEntry[]): Record<string, PriceDbEntry> {
  const map: Record<string, PriceDbEntry> = {}

  const put = (key: string, entry: PriceDbEntry): void => {
    if (!key) return
    const existing = map[key]
    if (!existing) {
      map[key] = entry
      return
    }
    const newPrice = typeof entry.divinePrice === 'number' ? entry.divinePrice : -1
    const oldPrice = typeof existing.divinePrice === 'number' ? existing.divinePrice : -1
    if (newPrice > oldPrice) {
      map[key] = entry
    }
  }

  for (const item of items) {
    const baseKey = normalizeName(item.name)
    put(baseKey, item)

    if (typeof item.baseType === 'string' && item.baseType.trim()) {
      const btKey = normalizeName(item.baseType)
      if (!baseKey.endsWith(btKey)) {
        put(`${baseKey} ${btKey}`, item)
      }
    }
  }

  return map
}

export const usePricesDbStore = create<PricesDbState>((set, get) => ({
  items: [],
  byName: {},
  updatedAt: null,
  rates: {
    divineToExalted: null,
    divineToChaos: null
  },
  isLoading: false,
  isScrapingPrices: false,
  progressPercent: 0,
  statusMessage: null,
  lastError: null,

  loadPrices: async () => {
    if (!window.api?.loadPricesDb) return
    set({ isLoading: true })
    try {
      const payload: PricesDbPayload = await window.api.loadPricesDb()
      const items = Array.isArray(payload?.items) ? payload.items : []
      set({
        items,
        byName: buildIndex(items),
        updatedAt: payload?.updatedAt ?? null,
        rates: payload?.rates ?? { divineToExalted: null, divineToChaos: null }
      })
    } finally {
      set({ isLoading: false })
    }
  },

  startPriceScraper: async () => {
    if (!window.api?.startPriceScraper) {
      return { ok: false, error: i18n.t('autoWizard.ipcUnavailable') }
    }
    set({
      isScrapingPrices: true,
      progressPercent: 0,
      lastError: null,
      statusMessage: i18n.t('autoWizard.startingPriceScraper')
    })
    try {
      const res = await window.api.startPriceScraper()
      if (!res.ok) {
        set({
          isScrapingPrices: false,
          progressPercent: 0,
          statusMessage: null,
          lastError:
            res.error ||
            i18n.t('autoWizard.scrapingError', {
              code: res.code ?? i18n.t('autoWizard.unknownCode')
            })
        })
        return res
      }
      return res
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      set({ isScrapingPrices: false, progressPercent: 0, statusMessage: null, lastError: msg })
      return { ok: false, error: msg }
    }
  },

  cancelPriceScraper: async () => {
    set({ isScrapingPrices: false, progressPercent: 0, statusMessage: null })
    if (!window.api?.cancelPriceScraper) return false
    return window.api.cancelPriceScraper()
  },

  handlePriceScraperEvent: (event) => {
    if (!get().isScrapingPrices) return

    if (event.type === 'error' && event.message) {
      if (
        /^(debugger attached\.?|waiting for the debugger to disconnect\.\.\.)/i.test(
          event.message.trim()
        )
      ) {
        return
      }
      set({ lastError: event.message })
    }
    if (event.type === 'progress' || event.type === 'log') {
      const pct =
        typeof event.percent === 'number'
          ? Math.min(100, Math.max(0, Math.round(event.percent)))
          : get().progressPercent
      const text =
        event.message ||
        (event.category
          ? `[${event.categoryIndex ?? 0}/${event.totalCategories ?? 0}] ${event.category}`
          : i18n.t('autoWizard.parsingPrices'))
      set({ statusMessage: text, progressPercent: pct })
    }
    if (event.type === 'done') {
      set({ isScrapingPrices: false, progressPercent: 0, statusMessage: null })
      void get().loadPrices()
    }
  },

  getPriceByName: (name: string) => {
    if (!name) return undefined
    return get().byName[normalizeName(name)]
  }
}))
