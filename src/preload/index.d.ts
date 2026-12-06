import { ElectronAPI } from '@electron-toolkit/preload'

export interface ScraperProgressEvent {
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

export interface PriceDbEntry {
  name: string
  baseType?: string
  slug: string
  economyCategory: string
  economyLabel: string
  divinePrice: number | null
  exaltedPrice: number | null
  rawPrice: number
  rawCurrency: string
}

export interface PricesDbPayload {
  updatedAt: string | null
  rates: {
    divineToExalted: number | null
    divineToChaos: number | null
  }
  count: number
  items: PriceDbEntry[]
}

export interface AppAPI {
  onRequestCloseConfirmation?: (callback: () => void) => () => void
  forceCloseWindow?: () => void
  saveProjectFileAs?: (projectName: string, content: string) => Promise<string | null>
  saveProjectFile?: (filePath: string, content: string) => Promise<void>
  openProjectFile?: () => Promise<{ filePath: string; content: string } | null>
  exportGameFilter?: (projectName: string, content: string) => Promise<void>
  loadItemsDb?: () => Promise<unknown[]>
  startScraper?: () => Promise<{
    ok: boolean
    error?: string
    code?: number | null
    count?: number
  }>
  cancelScraper?: () => Promise<boolean>
  onScraperProgress?: (callback: (event: ScraperProgressEvent) => void) => () => void
  loadPricesDb?: () => Promise<PricesDbPayload>
  startPriceScraper?: () => Promise<{
    ok: boolean
    error?: string
    code?: number | null
    count?: number
  }>
  cancelPriceScraper?: () => Promise<boolean>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: AppAPI
  }
}
