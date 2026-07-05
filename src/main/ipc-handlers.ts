import { ipcMain, dialog, shell } from 'electron';
import { IPC_CHANNELS } from '../shared/constants';
import { GameScanner } from './game-scanner';
import { BackupManager } from './backup-manager';
import { SyncManager } from './sync-manager';
import { AppDatabase } from './database';
import { SyncConfig } from '../shared/types';

export function registerIpcHandlers(
  db: AppDatabase,
  scanner: GameScanner,
  backupManager: BackupManager,
  syncManager: SyncManager
): void {

  // Scan games
  ipcMain.handle(IPC_CHANNELS.SCAN_GAMES, async () => {
    try {
      const games = scanner.scanAll();
      // Get last backup time for each game
      const allBackups = backupManager.getAllBackups();
      const gamesWithBackup = games.map(game => {
        const gameBackups = allBackups.filter(b => b.gameId === game.id);
        const lastBackup = gameBackups.length > 0
          ? gameBackups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
          : null;
        return {
          ...game,
          lastBackupAt: lastBackup?.createdAt || null,
        };
      });
      return { success: true, games: gamesWithBackup };
    } catch (error: any) {
      return { success: false, games: [], error: error.message };
    }
  });

  // Backup game
  ipcMain.handle(IPC_CHANNELS.BACKUP_GAME, async (_event, gameId: string) => {
    const result = await backupManager.backupGame(gameId);
    return result;
  });

  // Restore backup
  ipcMain.handle(IPC_CHANNELS.RESTORE_BACKUP, async (_event, backupId: string) => {
    const result = await backupManager.restoreBackup(backupId);
    return result;
  });

  // List backups
  ipcMain.handle(IPC_CHANNELS.LIST_BACKUPS, async (_event, gameId: string) => {
    try {
      const backups = backupManager.listBackups(gameId);
      return { success: true, backups };
    } catch (error: any) {
      return { success: false, backups: [], error: error.message };
    }
  });

  // Delete backup
  ipcMain.handle(IPC_CHANNELS.DELETE_BACKUP, async (_event, backupId: string) => {
    try {
      await backupManager.deleteBackup(backupId);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // Get backup info
  ipcMain.handle(IPC_CHANNELS.GET_BACKUP_INFO, async (_event, backupId: string) => {
    const info = backupManager.getBackupInfo(backupId);
    return info;
  });

  // Add custom game
  ipcMain.handle(IPC_CHANNELS.ADD_CUSTOM_GAME, async (_event, game: { id: string; name: string; savePath: string }) => {
    try {
      const platform = scanner.getPlatform();
      db.addGame({
        ...game,
        platform,
        custom: true,
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // Remove custom game
  ipcMain.handle(IPC_CHANNELS.REMOVE_CUSTOM_GAME, async (_event, gameId: string) => {
    try {
      db.removeGame(gameId);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // Get custom games
  ipcMain.handle(IPC_CHANNELS.GET_CUSTOM_GAMES, async () => {
    try {
      const games = scanner.scanCustomGames();
      return { success: true, games };
    } catch (error: any) {
      return { success: false, games: [], error: error.message };
    }
  });

  // Sync config
  ipcMain.handle(IPC_CHANNELS.GET_SYNC_CONFIG, async () => {
    return syncManager.getConfig();
  });

  ipcMain.handle(IPC_CHANNELS.SET_SYNC_CONFIG, async (_event, config: SyncConfig) => {
    try {
      const configJson = JSON.stringify(config);
      db.setSetting('syncConfig', configJson);
      syncManager.updateConfig(config);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // Sync now
  ipcMain.handle(IPC_CHANNELS.SYNC_NOW, async () => {
    try {
      const config = syncManager.getConfig();
      const result = await syncManager.syncToLocal(config.destPath);
      return result;
    } catch (error: any) {
      return { success: false, syncedFiles: 0, totalSize: 0, error: error.message };
    }
  });

  // Select directory dialog
  ipcMain.handle(IPC_CHANNELS.SELECT_DIRECTORY, async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
    });
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    return result.filePaths[0];
  });

  // Get app version
  ipcMain.handle(IPC_CHANNELS.GET_APP_VERSION, async () => {
    return process.env.npm_package_version || '1.0.0';
  });

  // Open backup directory
  ipcMain.handle(IPC_CHANNELS.OPEN_BACKUP_DIR, async () => {
    try {
      const config = syncManager.getConfig();
      if (config.destPath) {
        await shell.openPath(config.destPath);
      }
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });
}
