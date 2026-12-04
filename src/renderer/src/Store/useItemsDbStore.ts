import { create } from 'zustand'
import { ItemRecord } from '../types/Item'
import { rebuildItemIndexes } from '../utils/uniqueBaseHelper'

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
    if (get().isScraping) return { ok: false, error: 'Парсинг уже виконується' }
    if (!window.api?.startScraper) {
      return { ok: false, error: 'API скрапера недоступне' }
    }

    set({
      isScraping: true,
      scraperProgress: { type: 'progress', message: 'Запуск парсингу...', percent: 0 }
    })

    const res = await window.api.startScraper()
    if (!res?.ok) {
      set({ isScraping: false, scraperProgress: null })
      return { ok: false, error: res?.error || 'Не вдалося запустити парсинг' }
    }

    return { ok: true }
  },

  cancelScraper: async () => {
    await window.api?.cancelScraper?.()
    set({ isScraping: false, scraperProgress: null })
    await get().loadDb()
  },

  handleScraperEvent: (event) => {
    if (event.type === 'done') {
      set({ isScraping: false, scraperProgress: null })
      void get().loadDb()
      return
    }

    set({ scraperProgress: event })

    if (typeof event.percent === 'number' && event.percent >= 100) {
      setTimeout(() => {
        if (get().scraperProgress?.percent === 100) {
          set({ isScraping: false, scraperProgress: null })
          void get().loadDb()
        }
      }, 500)
    }
  }
}))
