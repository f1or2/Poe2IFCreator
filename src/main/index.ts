import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import * as fs from 'fs/promises'
import icon from '../../resources/icon.png?asset'

let mainWindow: BrowserWindow | null = null
let isExitingConfirmed = false

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 1280,
    minHeight: 720,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('close', (e) => {
    if (isExitingConfirmed) return
    if (!mainWindow || mainWindow.isDestroyed()) return

    e.preventDefault()
    mainWindow.webContents.send('project:request-close')
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.on('ping', () => console.log('pong'))

  // ==========================================
  // IPC ФАЙЛОВІ ДІАЛОГИ ДЛЯ РЕДАКТОРА
  // ==========================================

  // 1. Відкрити проєкт або готовий .filter файл
  ipcMain.handle('project:open-file', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: 'Відкрити проєкт або фільтр',
      filters: [
        {
          name: 'Проєкти та фільтри (*.poe2proj, *.filter, *.json)',
          extensions: ['poe2proj', 'filter', 'json']
        },
        { name: 'Фільтри PoE (*.filter)', extensions: ['filter'] },
        { name: 'Файли проєктів (*.poe2proj, *.json)', extensions: ['poe2proj', 'json'] },
        { name: 'Усі файли (*.*)', extensions: ['*'] }
      ],
      properties: ['openFile']
    })

    if (canceled || filePaths.length === 0) return null

    const filePath = filePaths[0]
    const content = await fs.readFile(filePath, 'utf-8')
    return { filePath, content }
  })

  // 2. Зберегти у відкритий файл (перезапис)
  ipcMain.handle('project:save-file', async (_event, filePath: string, content: string) => {
    await fs.writeFile(filePath, content, 'utf-8')
    return true
  })

  // 3. Зберегти як новий файл
  ipcMain.handle('project:save-file-as', async (_event, defaultName: string, content: string) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Зберегти проєкт як...',
      defaultPath: `${defaultName}.poe2proj`,
      filters: [{ name: 'PoE2 Filter Project', extensions: ['poe2proj', 'json'] }]
    })

    if (canceled || !filePath) return null

    await fs.writeFile(filePath, content, 'utf-8')
    return filePath
  })

  // 4. Експорт .filter для гри
  ipcMain.handle('project:export-filter', async (_event, defaultName: string, content: string) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Експорт фільтра у гру',
      defaultPath: `${defaultName}.filter`,
      filters: [{ name: 'PoE Filter', extensions: ['filter'] }]
    })

    if (canceled || !filePath) return false

    await fs.writeFile(filePath, content, 'utf-8')
    return true
  })

  // 5. Підтверджене закриття вікна після відповіді оверлея в renderer
  ipcMain.on('project:force-close', () => {
    isExitingConfirmed = true
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.destroy()
    }
    app.exit(0)
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
