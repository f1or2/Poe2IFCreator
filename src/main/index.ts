import { app, shell, BrowserWindow, ipcMain, dialog, protocol, utilityProcess } from 'electron'
import { join, extname, normalize, sep } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import * as fs from 'fs/promises'
import { existsSync } from 'fs'
import { autoUpdater } from 'electron-updater'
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
let activePriceScraperProcess: ReturnType<typeof utilityProcess.fork> | null = null

const getDbDir = (): string => join(app.getPath('userData'), 'db')
const getDbFilePath = (): string => join(getDbDir(), 'itemsDb.json')
const getPricesFilePath = (): string => join(getDbDir(), 'pricesDb.json')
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

const getPriceScraperScriptPath = (): string | null => {
  const candidates = is.dev
    ? [join(app.getAppPath(), 'scripts', 'runPriceScraper.mjs')]
    : [
        join(process.resourcesPath, 'scripts', 'runPriceScraper.mjs'),
        join(
          app.getAppPath().replace('app.asar', 'app.asar.unpacked'),
          'scripts',
          'runPriceScraper.mjs'
        ),
        join(app.getAppPath(), 'scripts', 'runPriceScraper.mjs')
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

interface PricesPayload {
  updatedAt: string | null
  rates: {
    divineToExalted: number | null
    divineToChaos: number | null
  }
  count: number
  items: unknown[]
}

const EMPTY_PRICES_PAYLOAD: PricesPayload = {
  updatedAt: null,
  rates: { divineToExalted: null, divineToChaos: null },
  count: 0,
  items: []
}

function getCleanScraperEnv(extra: Record<string, string>): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, ...extra }
  delete env.NODE_OPTIONS
  delete env.ELECTRON_RUN_AS_NODE
  return env
}

function filterDebuggerStderrNoise(raw: string): string {
  const noiseRe =
    /^(debugger attached\.?|waiting for the debugger to disconnect\.\.\.|debugger listening on\b|for help, see: https:\/\/nodejs\.org\/en\/docs\/inspector)/i
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !noiseRe.test(line))
    .join('\n')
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

async function tryReadPricesPayload(filePath: string): Promise<PricesPayload | null> {
  try {
    if (!existsSync(filePath)) return null
    const raw = await fs.readFile(filePath, 'utf-8')
    const trimmed = raw.replace(/^\uFEFF/, '').trim()
    if (!trimmed) return EMPTY_PRICES_PAYLOAD
    const parsed = JSON.parse(trimmed)
    if (parsed && Array.isArray(parsed.items)) {
      return {
        updatedAt: parsed.updatedAt ?? null,
        rates: {
          divineToExalted: parsed.rates?.divineToExalted ?? null,
          divineToChaos: parsed.rates?.divineToChaos ?? null
        },
        count: parsed.items.length,
        items: parsed.items
      }
    }
    return EMPTY_PRICES_PAYLOAD
  } catch {
    return EMPTY_PRICES_PAYLOAD
  }
}

async function readPricesDbSafe(): Promise<PricesPayload> {
  const userPrices = await tryReadPricesPayload(getPricesFilePath())
  if (userPrices !== null) return userPrices

  if (is.dev) {
    const devPrices = await tryReadPricesPayload(
      join(app.getAppPath(), 'src', 'data', 'pricesDb.json')
    )
    if (devPrices !== null) return devPrices
  }

  return EMPTY_PRICES_PAYLOAD
}

function stopChildScrapers(): void {
  if (activeScraperProcess) {
    activeScraperProcess.kill()
    activeScraperProcess = null
  }
  if (activePriceScraperProcess) {
    activePriceScraperProcess.kill()
    activePriceScraperProcess = null
  }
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
  electronApp.setAppUserModelId('com.poe2ifcreator.app')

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
      return { ok: false, alreadyRunning: true }
    }

    const scriptPath = getScraperScriptPath()
    if (!scriptPath) {
      return { ok: false, error: 'SCRAPER_SCRIPT_NOT_FOUND' }
    }

    const dbDir = getDbDir()
    const assetsDir = getAssetsImgDir()
    const dbFile = getDbFilePath()
    await fs.mkdir(dbDir, { recursive: true })
    await fs.mkdir(assetsDir, { recursive: true })

    return new Promise((resolve) => {
      let settled = false

      const child = utilityProcess.fork(scriptPath, [], {
        env: getCleanScraperEnv({
          POE2_DB_FILE: dbFile,
          POE2_ASSETS_DIR: assetsDir
        }),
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
        const text = filterDebuggerStderrNoise(chunk.toString())
        if (text && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', { type: 'error', message: text })
        }
      })

      child.on('error', (errType) => {
        if (activeScraperProcess === child) {
          activeScraperProcess = null
        }
        const errMessage = String(errType || 'Scraper process error')
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', {
            type: 'error',
            message: errMessage
          })
        }
        if (!settled) {
          settled = true
          resolve({ ok: false, error: errMessage })
        }
      })

      child.on('exit', async (code) => {
        if (activeScraperProcess === child) {
          activeScraperProcess = null
        }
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
  // IPC БАЗИ ЦІН ТА СКРАПЕРА ЦІН
  // ==========================================

  ipcMain.handle('prices:load', async () => {
    return readPricesDbSafe()
  })

  ipcMain.handle('prices:scraper-start', async () => {
    if (activePriceScraperProcess) {
      return { ok: false, alreadyRunning: true }
    }

    const scriptPath = getPriceScraperScriptPath()
    if (!scriptPath) {
      return { ok: false, error: 'PRICE_SCRAPER_SCRIPT_NOT_FOUND' }
    }

    const dbDir = getDbDir()
    const pricesFile = getPricesFilePath()
    await fs.mkdir(dbDir, { recursive: true })

    return new Promise((resolve) => {
      let settled = false

      const child = utilityProcess.fork(scriptPath, [], {
        env: getCleanScraperEnv({
          POE2_PRICES_FILE: pricesFile
        }),
        stdio: 'pipe'
      })

      activePriceScraperProcess = child

      child.on('message', (msg) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', msg)
        }
      })

      child.stdout?.on('data', () => {
        // Дренуємо stdout, щоб пайп не блокував дочірній процес
      })

      child.stderr?.on('data', (chunk) => {
        const text = filterDebuggerStderrNoise(chunk.toString())
        if (text && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', { type: 'error', message: text })
        }
      })

      child.on('error', (errType) => {
        if (activePriceScraperProcess === child) {
          activePriceScraperProcess = null
        }
        const errMessage = String(errType || 'Price scraper process error')
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', {
            type: 'error',
            message: errMessage
          })
        }
        if (!settled) {
          settled = true
          resolve({ ok: false, error: errMessage })
        }
      })

      child.on('exit', async (code) => {
        if (activePriceScraperProcess === child) {
          activePriceScraperProcess = null
        }
        const payload = await readPricesDbSafe()
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('scraper:progress', {
            type: 'done',
            code,
            count: payload.count
          })
        }
        if (!settled) {
          settled = true
          resolve({ ok: code === 0, code, count: payload.count })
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

  ipcMain.handle('prices:scraper-cancel', async () => {
    if (!activePriceScraperProcess) return false
    const killed = activePriceScraperProcess.kill()
    activePriceScraperProcess = null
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
    stopChildScrapers()
    isExitingConfirmed = true
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.destroy()
    }
    app.exit(0)
  })

  createWindow()

  // ==========================================
  // IPC ТА ЛОГІКА АВТООНОВЛЕННЯ
  // ==========================================

  ipcMain.handle('updater:install', () => {
    stopChildScrapers()
    isExitingConfirmed = true
    autoUpdater.quitAndInstall()
  })

  if (!is.dev) {
    autoUpdater.autoDownload = true
    autoUpdater.autoInstallOnAppQuit = true

    autoUpdater.on('update-available', (info) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('updater:status', {
          status: 'available',
          version: info.version
        })
      }
    })

    autoUpdater.on('download-progress', (progress) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('updater:status', {
          status: 'downloading',
          percent: Math.round(progress.percent)
        })
      }
    })

    autoUpdater.on('update-downloaded', (info) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('updater:status', {
          status: 'downloaded',
          version: info.version
        })
      }
    })

    autoUpdater.on('error', (err) => {
      console.error('[AutoUpdater]', err)
    })

    void autoUpdater.checkForUpdates().catch((err) => {
      console.error('[AutoUpdater] Check failed:', err)
    })
  }

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  stopChildScrapers()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
