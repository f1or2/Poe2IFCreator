import { ElectronAPI } from '@electron-toolkit/preload'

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
