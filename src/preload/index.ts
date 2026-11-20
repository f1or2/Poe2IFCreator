import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  openProjectFile: () => ipcRenderer.invoke('project:open-file'),
  saveProjectFile: (filePath: string, content: string) =>
    ipcRenderer.invoke('project:save-file', filePath, content),
  saveProjectFileAs: (defaultName: string, content: string) =>
    ipcRenderer.invoke('project:save-file-as', defaultName, content),
  exportGameFilter: (defaultName: string, content: string) =>
    ipcRenderer.invoke('project:export-filter', defaultName, content),

  // Додано синхронний виклик для закриття вікна
  askCloseConfirmation: () => ipcRenderer.sendSync('project:ask-close')
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolated is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
