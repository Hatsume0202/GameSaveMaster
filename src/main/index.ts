import { app, BrowserWindow } from 'electron';
import path from 'path';
import { AppDatabase } from './database';
import { GameScanner } from './game-scanner';
import { BackupManager } from './backup-manager';
import { SyncManager } from './sync-manager';
import { registerIpcHandlers } from './ipc-handlers';
import { createMainWindow } from './window';
import { SyncConfig } from '../shared/types';

let db: AppDatabase | null = null;
let scanner: GameScanner | null = null;
let backupManager: BackupManager | null = null;
let syncManager: SyncManager | null = null;

function getAppDataPath(): string {
  const appData = app.getPath('userData');
  return appData;
}

function initializeServices(): void {
  const appDataPath = getAppDataPath();
  const backupDir = path.join(appDataPath, 'backups');
  const dbDir = appDataPath;

  // Initialize database
  db = new AppDatabase(dbDir);

  // Initialize scanner
  scanner = new GameScanner(db);

  // Initialize backup manager
  backupManager = new BackupManager(db, backupDir);

  // Initialize sync manager
  const savedConfig = db.getSetting('syncConfig');
  let syncConfig: SyncConfig = {
    enabled: false,
    destPath: '',
    interval: 60,
  };

  if (savedConfig) {
    try {
      const parsed = JSON.parse(savedConfig);
      syncConfig = { ...syncConfig, ...parsed };
    } catch { /* use defaults */ }
  }

  syncManager = new SyncManager(syncConfig);

  // Register IPC handlers
  registerIpcHandlers(db, scanner, backupManager, syncManager);
}

app.whenReady().then(() => {
  initializeServices();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (db) {
    db.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

export { db, scanner, backupManager, syncManager };
