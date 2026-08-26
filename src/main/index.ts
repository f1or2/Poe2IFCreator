import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import * as fs from 'fs/promises'
import icon from '../../resources/icon.png?asset'

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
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
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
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

  // 1. Відкрити проєкт
  ipcMain.handle('project:open-file', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: 'Відкрити проєкт фільтра',
      filters: [{ name: 'PoE2 Filter Project', extensions: ['poe2proj', 'json'] }],
      properties: ['openFile']
    });
  
    if (canceled || filePaths.length === 0) return null;
  
    const filePath = filePaths[0];
    const content = await fs.readFile(filePath, 'utf-8');
    return { filePath, content };
  });
  
  // 2. Зберегти у відкритий файл (перезапис)
  ipcMain.handle('project:save-file', async (_event, filePath: string, content: string) => {
    await fs.writeFile(filePath, content, 'utf-8');
    return true;
  });
  
  // 3. Зберегти як новий файл
  ipcMain.handle('project:save-file-as', async (_event, defaultName: string, content: string) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Зберегти проєкт як...',
      defaultPath: `${defaultName}.poe2proj`,
      filters: [{ name: 'PoE2 Filter Project', extensions: ['poe2proj', 'json'] }]
    });
  
    if (canceled || !filePath) return null;
  
    await fs.writeFile(filePath, content, 'utf-8');
    return filePath;
  });
  
  // 4. Експорт .filter для гри
  ipcMain.handle('project:export-filter', async (_event, defaultName: string, content: string) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Експорт фільтра у гру',
      defaultPath: `${defaultName}.filter`,
      filters: [{ name: 'PoE Filter', extensions: ['filter'] }]
    });
  
    if (canceled || !filePath) return false;
  
    await fs.writeFile(filePath, content, 'utf-8');
    return true;
  });

  // 5. Системний діалог при закритті вікна (СИНХРОННИЙ)
  ipcMain.on('project:ask-close', (event) => {
    const choice = dialog.showMessageBoxSync({
      type: 'warning',
      buttons: ['Вийти без збереження', 'Скасувати'],
      defaultId: 1,
      cancelId: 1,
      title: 'Незбережені зміни',
      message: 'У вас є незбережені зміни. Якщо ви вийдете, вони будуть втрачені. Дійсно вийти?'
    });
    
    // Якщо користувач обрав "Вийти" (індекс 0), повертаємо true
    event.returnValue = (choice === 0);
  });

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