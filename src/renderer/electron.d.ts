interface ElectronAPI {
  scanGames: () => Promise<{ success: boolean; games: any[]; error?: string }>;
  backupGame: (gameId: string) => Promise<{ success: boolean; backupId?: string; error?: string; size?: number; compressedSize?: number; fileCount?: number }>;
  restoreBackup: (backupId: string) => Promise<{ success: boolean; error?: string; restoredFiles: number }>;
  listBackups: (gameId: string) => Promise<{ success: boolean; backups: any[]; error?: string }>;
  deleteBackup: (backupId: string) => Promise<{ success: boolean; error?: string }>;
  getBackupInfo: (backupId: string) => Promise<any>;
  addCustomGame: (game: { id: string; name: string; savePath: string }) => Promise<{ success: boolean; error?: string }>;
  removeCustomGame: (gameId: string) => Promise<{ success: boolean; error?: string }>;
  getCustomGames: () => Promise<{ success: boolean; games: any[]; error?: string }>;
  getSyncConfig: () => Promise<any>;
  setSyncConfig: (config: any) => Promise<{ success: boolean; error?: string }>;
  syncNow: () => Promise<{ success: boolean; syncedFiles: number; totalSize: number; error?: string }>;
  selectDirectory: () => Promise<string | null>;
  getAppVersion: () => Promise<string>;
  openBackupDir: () => Promise<{ success: boolean; error?: string }>;
}

interface Window {
  electronAPI: ElectronAPI;
}
