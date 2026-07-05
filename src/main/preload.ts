import { contextBridge, ipcRenderer } from 'electron';

const api = {
  scanGames: () => ipcRenderer.invoke('scan-games'),
  backupGame: (gameId: string) => ipcRenderer.invoke('backup-game', gameId),
  restoreBackup: (backupId: string) => ipcRenderer.invoke('restore-backup', backupId),
  listBackups: (gameId: string) => ipcRenderer.invoke('list-backups', gameId),
  deleteBackup: (backupId: string) => ipcRenderer.invoke('delete-backup', backupId),
  getBackupInfo: (backupId: string) => ipcRenderer.invoke('get-backup-info', backupId),
  addCustomGame: (game: { id: string; name: string; savePath: string }) =>
    ipcRenderer.invoke('add-custom-game', game),
  removeCustomGame: (gameId: string) => ipcRenderer.invoke('remove-custom-game', gameId),
  getCustomGames: () => ipcRenderer.invoke('get-custom-games'),
  getSyncConfig: () => ipcRenderer.invoke('get-sync-config'),
  setSyncConfig: (config: any) => ipcRenderer.invoke('set-sync-config', config),
  syncNow: () => ipcRenderer.invoke('sync-now'),
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  openBackupDir: () => ipcRenderer.invoke('open-backup-dir'),
};

contextBridge.exposeInMainWorld('electronAPI', api);

export type ElectronAPI = typeof api;
