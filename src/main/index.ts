import { app, BrowserWindow, ipcMain, session } from 'electron';
import path from 'path';
import { autoUpdater } from 'electron-updater';
import log from 'electron-log';

autoUpdater.logger = log;

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
    },
  });

  // Set required headers for HLS streams
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['*://*/*'] },
    (details, callback) => {
      const headers = { ...details.requestHeaders };
      if (details.url.includes('.m3u8') || details.url.includes('.ts')) {
        headers['Referer'] = 'https://hianime.to/';
      }
      callback({ requestHeaders: headers });
    }
  );

  const isDev = process.argv.includes('--dev') || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Window controls
ipcMain.on('window:minimize', () => mainWindow?.minimize());
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize();
  else mainWindow?.maximize();
});
ipcMain.on('window:close', () => mainWindow?.close());
ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized() ?? false);

// Picture-in-picture mini player
ipcMain.on('pip:enable', () => {
  if (!mainWindow) return;
  mainWindow.setAlwaysOnTop(true);
  mainWindow.setSize(400, 260);
  mainWindow.setMinimumSize(320, 200);
  mainWindow.setPosition(
    require('electron').screen.getPrimaryDisplay().workAreaSize.width - 420,
    require('electron').screen.getPrimaryDisplay().workAreaSize.height - 280
  );
});

ipcMain.on('pip:disable', () => {
  if (!mainWindow) return;
  mainWindow.setAlwaysOnTop(false);
  mainWindow.setSize(1400, 900);
  mainWindow.setMinimumSize(900, 600);
  mainWindow.center();
});

app.whenReady().then(() => {
  createWindow();
  if (app.isPackaged) {
    autoUpdater.checkForUpdatesAndNotify();
  }
});

autoUpdater.on('update-downloaded', () => {
  mainWindow?.webContents.send('update:ready');
});

ipcMain.on('update:install', () => {
  autoUpdater.quitAndInstall();
});

app.on('window-all-closed', () => app.quit());
