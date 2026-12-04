import { app, shell, BrowserWindow, ipcMain, dialog, protocol, utilityProcess } from 'electron'
import { join, extname, normalize, sep } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import * as fs from 'fs/promises'
import { existsSync } from 'fs'
import icon from '../../resources/icon.png?asset'

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'poe2-asset',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true
    }
  }
])

let mainWindow: BrowserWindow | null = null
let isExitingConfirmed = false
let activeScraperProcess: ReturnType<typeof utilityProcess.fork> | null = null

const getDbDir = (): string => join(app.getPath('userData'), 'db')
const getDbFilePath = (): string => join(getDbDir(), 'itemsDb.json')
const getAssetsImgDir = (): string => join(getDbDir(), 'assets', 'img')

const getScraperScriptPath = (): string | null => {
  const candidates = is.dev
    ? [join(app.getAppPath(), 'scripts', 'runScraper.mjs')]
    : [
        join(process.resourcesPath, 'scripts', 'runScraper.mjs'),
        join(
          app.getAppPath().replace('app.asar', 'app.asar.unpacked'),
          'scripts',
          'runScraper.mjs'
        ),
        join(app.getAppPath(), 'scripts', 'runScraper.mjs')
      ]

  return candidates.find((p) => existsSync(p)) || null
}

const MIME_TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
}

async function tryReadJsonArray(filePath: string): Promise<unknown[] | null> {
  try {
    if (!existsSync(filePath)) return null
    const raw = await fs.readFile(filePath, 'utf-8')
    const trimmed = raw.replace(/^\uFEFF/, '').trim()
    if (!trimmed) return []
    const parsed = JSON.parse(trimmed)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function readItemsDbSafe(): Promise<unknown[]> {
  const userDb = await tryReadJsonArray(getDbFilePath())
  if (userDb !== null) return userDb

  if (is.dev) {
    const devDb = await tryReadJsonArray(join(app.getAppPath(), 'src', 'data', 'itemsDb.json'))
    if (devDb !== null) return devDb
  }

  return []
}

function resolveSafeAssetPath(baseDir: string, relPath: string): string | null {
  const normalizedBase = normalize(baseDir)
  const resolved = normalize(join(normalizedBase, relPath))
  if (!resolved.startsWith(normalizedBase + sep)) return null
  return existsSync(resolved) ? resolved : null
}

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

  // poe2-asset://img/<folder>/<file>.webp -> <userData>/db/assets/img/<folder>/<file>.webp
  protocol.handle('poe2-asset', async (request) => {
    try {
      const url = new URL(request.url)
      const relPath = decodeURIComponent(url.pathname).replace(/^[/\\]+/, '')

      let filePath = resolveSafeAssetPath(getAssetsImgDir(), relPath)
      if (!filePath && is.dev) {
        const devAssetsDir = join(app.getAppPath(), 'src', 'renderer', 'src', 'assets', 'img')
        filePath = resolveSafeAssetPath(devAssetsDir, relPath)
      }

      if (!filePath) {
        return new Response('Not Found', { status: 404 })
      }

      const data = await fs.readFile(filePath)
      const ext = extname(filePath).toLowerCase()
      return new Response(data, {
        headers: {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-cache'
        }
      })
    } catch {
      return new Response('Error', { status: 500 })
    }
  })

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.on('ping', () => console.log('pong'))

  // ==========================================
  // IPC БАЗИ ДАНИХ ТА СКРАПЕРА
  // ==========================================

  ipcMain.handle('db:load', async () => {
    return readItemsDbSafe()
  })

  ipcMain.handle('scraper:start', async () => {
    if (activeScraperProcess) {
      return { ok: false, error: 'Парсинг уже виконується' }
    }

    const scriptPath = getScraperScriptPath()
    if (!scriptPath) {
      return { ok: false, error: 'Не знайдено скрипт scripts/runScraper.mjs' }
    }

    const dbDir = getDbDir()
    const assetsDir = getAssetsImgDir()
    const dbFile = getDbFilePath()
    await fs.mkdir(dbDir, { recursive: true })
    await fs.mkdir(assetsDir, { recursive: true })

    return new Promise((resolve) => {
      let settled = false

      const child = utilityProcess.fork(scriptPath, [], {
        env: {
          ...process.env,
          POE2_DB_FILE: dbFile,
          POE2_ASSETS_DIR: assetsDir
        },
        stdio: 'pipe'
      })

      activeScraperProcess = child

      child.on('message', (msg) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', msg)
        }
      })

      child.stdout?.on('data', () => {
        // Дренуємо stdout, щоб пайп не блокував дочірній процес
      })

      child.stderr?.on('data', (chunk) => {
        const text = chunk.toString().trim()
        if (text && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', { type: 'error', message: text })
        }
      })

      child.on('exit', async (code) => {
        activeScraperProcess = null
        const items = await readItemsDbSafe()
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', {
            type: 'done',
            code,
            count: items.length
          })
        }
        if (!settled) {
          settled = true
          resolve({ ok: code === 0, code, count: items.length })
        }
      })

      child.on('spawn', () => {
        if (!settled) {
          settled = true
          resolve({ ok: true })
        }
      })
    })
  })

  ipcMain.handle('scraper:cancel', async () => {
    if (!activeScraperProcess) return false
    const killed = activeScraperProcess.kill()
    activeScraperProcess = null
    return killed
  })

  // ==========================================
  // IPC ФАЙЛОВІ ДІАЛОГИ ДЛЯ РЕДАКТОРА
  // ==========================================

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

  ipcMain.handle('project:save-file', async (_event, filePath: string, content: string) => {
    await fs.writeFile(filePath, content, 'utf-8')
    return true
  })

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

  ipcMain.on('project:force-close', () => {
    if (activeScraperProcess) {
      activeScraperProcess.kill()
      activeScraperProcess = null
    }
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
  if (activeScraperProcess) {
    activeScraperProcess.kill()
    activeScraperProcess = null
  }
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
