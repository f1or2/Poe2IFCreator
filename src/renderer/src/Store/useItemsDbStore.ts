import { create } from 'zustand'
import i18n from '../i18n'
import { ItemRecord } from '../types/Item'
import { rebuildItemIndexes } from '../utils/uniqueBaseHelper'
import { usePricesDbStore } from './usePricesDbStore'

export interface ScraperProgressState {
  type: 'progress' | 'log' | 'error' | 'done'
  category?: string
  categoryIndex?: number
  totalCategories?: number
  itemName?: string
  itemIndex?: number
  totalItems?: number
  percent?: number
  message?: string
  code?: number | null
  count?: number
}

interface ItemsDbState {
  items: ItemRecord[]
  isLoading: boolean
  isScraping: boolean
  scraperProgress: ScraperProgressState | null
  loadDb: () => Promise<void>
  startScraper: () => Promise<{ ok: boolean; error?: string }>
  cancelScraper: () => Promise<void>
  handleScraperEvent: (event: ScraperProgressState) => void
}

const syncPricesAfterScraper = (): void => {
  usePricesDbStore.setState({ isScrapingPrices: false })
  void usePricesDbStore.getState().loadPrices()
}

export const useItemsDbStore = create<ItemsDbState>((set, get) => ({
  items: [],
  isLoading: true,
  isScraping: false,
  scraperProgress: null,

  loadDb: async () => {
    set({ isLoading: true })
    try {
      const data = window.api?.loadItemsDb ? await window.api.loadItemsDb() : []
      const safeItems = Array.isArray(data) ? (data as ItemRecord[]) : []
      rebuildItemIndexes(safeItems)
      set({ items: safeItems, isLoading: false })
    } catch {
      rebuildItemIndexes([])
      set({ items: [], isLoading: false })
    }
  },

  startScraper: async () => {
    if (get().isScraping) {
      return { ok: false }
    }

    if (!window.api?.startScraper) {
      return {
        ok: false,
        error: i18n.t('scraper.apiUnavailable', {
          defaultValue: 'Scraper API is unavailable'
        })
      }
    }

    set({
      isScraping: true,
      scraperProgress: {
        type: 'progress',
        message: i18n.t('scraper.starting', { defaultValue: 'Starting scraper...' }),
        percent: 0
      }
    })

    try {
      const res = (await window.api.startScraper()) as
        { ok?: boolean; error?: string; alreadyRunning?: boolean } | undefined

      if (!res?.ok) {
        set({ isScraping: false, scraperProgress: null })
        if (res?.alreadyRunning) {
          return { ok: false }
        }
        return {
          ok: false,
          error:
            res?.error ||
            i18n.t('scraper.startFailed', {
              defaultValue: 'Failed to start scraper'
            })
        }
      }

      return { ok: true }
    } catch {
      set({ isScraping: false, scraperProgress: null })
      return {
        ok: false,
        error: i18n.t('scraper.startFailed', {
          defaultValue: 'Failed to start scraper'
        })
      }
    }
  },

  cancelScraper: async () => {
    await window.api?.cancelScraper?.()
    usePricesDbStore.setState({ isScrapingPrices: false })
    set({ isScraping: false, scraperProgress: null })
    await get().loadDb()
    await usePricesDbStore.getState().loadPrices()
  },

  handleScraperEvent: (event) => {
    if (event.type === 'done') {
      set({ isScraping: false, scraperProgress: null })
      void get().loadDb()
      syncPricesAfterScraper()
      return
    }

    if (event.type === 'error' && typeof event.code === 'number') {
      set({ isScraping: false, scraperProgress: null })
      void get().loadDb()
      syncPricesAfterScraper()
      return
    }

    set({ scraperProgress: event })

    if (typeof event.percent === 'number' && event.percent >= 100) {
      setTimeout(() => {
        if (get().isScraping && (get().scraperProgress?.percent ?? 0) >= 100) {
          set({ isScraping: false, scraperProgress: null })
          void get().loadDb()
          syncPricesAfterScraper()
        }
      }, 400)
    }
  }
}))
