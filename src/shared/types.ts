export interface Game {
  id: string;
  name: string;
  savePath: string;
  platform: Platform;
  custom: boolean;
  createdAt: string;
  icon?: string;
  lastBackupAt?: string;
}

export interface BackupMeta {
  id: string;
  gameId: string;
  gameName: string;
  filePath: string;
  size: number;
  compressedSize: number;
  fileCount: number;
  version: number;
  createdAt: string;
  description?: string;
}

export interface DetectedGame {
  id: string;
  name: string;
  savePath: string;
  exists: boolean;
  platform: Platform;
  icon?: string;
}

export interface SyncConfig {
  enabled: boolean;
  destPath: string;
  interval: number;
}

export interface BackupResult {
  success: boolean;
  backupId?: string;
  error?: string;
  size?: number;
  compressedSize?: number;
  fileCount?: number;
}

export interface RestoreResult {
  success: boolean;
  error?: string;
  restoredFiles: number;
}

export interface SyncResult {
  success: boolean;
  syncedFiles: number;
  totalSize: number;
  error?: string;
}

export interface AppSettings {
  syncConfig: SyncConfig;
  backupDir: string;
  theme: 'dark' | 'light';
  language: 'zh-CN' | 'en';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}

export type Platform = 'windows' | 'linux' | 'macos' | 'unknown';

export type PageView = 'games' | 'backups' | 'settings';
