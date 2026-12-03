import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI, ElectronAPI } from '@electron-toolkit/preload'

export interface AppAPI {
  onRequestCloseConfirmation?: (callback: () => void) => () => void
  forceCloseWindow?: () => void
  saveProjectFileAs?: (projectName: string, content: string) => Promise<string | null>
  saveProjectFile?: (filePath: string, content: string) => Promise<void>
  openProjectFile?: () => Promise<{ filePath: string; content: string } | null>
  exportGameFilter?: (projectName: string, content: string) => Promise<void>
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
    ipcRenderer.invoke('project:export-filter', projectName, content)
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
