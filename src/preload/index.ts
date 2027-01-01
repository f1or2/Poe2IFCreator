import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI, ElectronAPI } from '@electron-toolkit/preload'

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

export interface UpdaterStatusEvent {
  status: 'available' | 'downloading' | 'downloaded'
  version?: string
  percent?: number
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
  onUpdaterStatus?: (callback: (event: UpdaterStatusEvent) => void) => () => void
  installUpdate?: () => Promise<void>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: AppAPI
  }
}

const api: AppAPI = {
  onRequestCloseConfirmation: (callback) => {
    const listener = (): void => callback()
    ipcRenderer.on('project:request-close', listener)
    return () => {
      ipcRenderer.removeListener('project:request-close', listener)
    }
  },
  forceCloseWindow: () => {
    ipcRenderer.send('project:force-close')
  },
  saveProjectFileAs: (projectName, content) =>
    ipcRenderer.invoke('project:save-file-as', projectName, content),
  saveProjectFile: (filePath, content) =>
    ipcRenderer.invoke('project:save-file', filePath, content),
  openProjectFile: () => ipcRenderer.invoke('project:open-file'),
  exportGameFilter: (projectName, content) =>
    ipcRenderer.invoke('project:export-filter', projectName, content),
  loadItemsDb: () => ipcRenderer.invoke('db:load'),
  startScraper: () => ipcRenderer.invoke('scraper:start'),
  cancelScraper: () => ipcRenderer.invoke('scraper:cancel'),
  onScraperProgress: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, data: ScraperProgressEvent): void =>
      callback(data)
    ipcRenderer.on('scraper:progress', listener)
    return () => {
      ipcRenderer.removeListener('scraper:progress', listener)
    }
  },
  loadPricesDb: () => ipcRenderer.invoke('prices:load'),
  startPriceScraper: () => ipcRenderer.invoke('prices:scraper-start'),
  cancelPriceScraper: () => ipcRenderer.invoke('prices:scraper-cancel'),
  onUpdaterStatus: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, data: UpdaterStatusEvent): void =>
      callback(data)
    ipcRenderer.on('updater:status', listener)
    return () => {
      ipcRenderer.removeListener('updater:status', listener)
    }
  },
  installUpdate: () => ipcRenderer.invoke('updater:install')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
