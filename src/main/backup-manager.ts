import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';
import { v4 as uuidv4 } from 'uuid';
import { BackupMeta, BackupResult, RestoreResult } from '../shared/types';
import { AppDatabase } from './database';

// Simple UUID v4 generator (avoids dependency)
function generateId(): string {
  const uuid = () =>
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  return uuid();
}

export class BackupManager {
  private db: AppDatabase;
  private backupDir: string;

  constructor(db: AppDatabase, backupDir: string) {
    this.db = db;
    this.backupDir = backupDir;
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
  }

  async backupGame(gameId: string): Promise<BackupResult> {
    try {
      const game = this.db.getGame(gameId);
      if (!game) {
        return { success: false, error: `未找到游戏: ${gameId}` };
      }

      const savePath = game.savePath;
      if (!savePath || !fs.existsSync(savePath)) {
        return { success: false, error: `存档路径不存在: ${savePath}` };
      }

      // Create backup directory
      const gameBackupDir = path.join(this.backupDir, gameId);
      if (!fs.existsSync(gameBackupDir)) {
        fs.mkdirSync(gameBackupDir, { recursive: true });
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const version = this.db.getNextVersion(gameId);
      const backupFilename = `${gameId}_v${version}_${timestamp}.zip`;
      const backupPath = path.join(gameBackupDir, backupFilename);

      // Create zip archive
      const zip = new AdmZip();

      // Read all files in save directory
      const files = this.readDirRecursive(savePath);
      let totalSize = 0;

      for (const file of files) {
        const relativePath = path.relative(savePath, file);
        const stats = fs.statSync(file);
        if (stats.isFile()) {
          zip.addLocalFile(file, path.dirname(relativePath));
          totalSize += stats.size;
        }
      }

      zip.writeZip(backupPath);
      const zipStats = fs.statSync(backupPath);

      const backupId = generateId();
      const gameName = game.name || gameId;

      this.db.addBackup({
        id: backupId,
        gameId,
        gameName,
        filePath: backupPath,
        size: totalSize,
        compressedSize: zipStats.size,
        fileCount: files.filter(f => fs.statSync(f).isFile()).length,
        version,
      });

      return {
        success: true,
        backupId,
        size: totalSize,
        compressedSize: zipStats.size,
        fileCount: files.filter(f => fs.statSync(f).isFile()).length,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `备份失败: ${error.message}`,
      };
    }
  }

  async restoreBackup(backupId: string): Promise<RestoreResult> {
    try {
      const backup = this.db.getBackup(backupId);
      if (!backup) {
        return { success: false, error: `未找到备份: ${backupId}`, restoredFiles: 0 };
      }

      const game = this.db.getGame(backup.gameId);
      if (!game) {
        return { success: false, error: `未找到游戏: ${backup.gameId}`, restoredFiles: 0 };
      }

      const savePath = game.savePath;
      if (!savePath) {
        return { success: false, error: '游戏存档路径未设置', restoredFiles: 0 };
      }

      const zipPath = backup.filePath;
      if (!fs.existsSync(zipPath)) {
        return { success: false, error: `备份文件不存在: ${zipPath}`, restoredFiles: 0 };
      }

      // Create a backup of current save before restoring (safety)
      const safetyBackup = await this.backupGame(backup.gameId);

      // Ensure save directory exists
      if (!fs.existsSync(savePath)) {
        fs.mkdirSync(savePath, { recursive: true });
      }

      // Extract zip to save path
      const zip = new AdmZip(zipPath);
      zip.extractAllTo(savePath, true);

      const zipEntries = zip.getEntries();
      const restoredFiles = zipEntries.filter(e => !e.isDirectory).length;

      return {
        success: true,
        restoredFiles,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `恢复失败: ${error.message}`,
        restoredFiles: 0,
      };
    }
  }

  listBackups(gameId: string): BackupMeta[] {
    const backups = this.db.getBackups(gameId);
    return backups.map((b: any) => ({
      id: b.id,
      gameId: b.gameId,
      gameName: b.gameName,
      filePath: b.filePath,
      size: b.size,
      compressedSize: b.compressedSize,
      fileCount: b.fileCount,
      version: b.version,
      createdAt: b.createdAt,
      description: b.description,
    }));
  }

  getAllBackups(): BackupMeta[] {
    const backups = this.db.getAllBackups();
    return backups.map((b: any) => ({
      id: b.id,
      gameId: b.gameId,
      gameName: b.gameName,
      filePath: b.filePath,
      size: b.size,
      compressedSize: b.compressedSize,
      fileCount: b.fileCount,
      version: b.version,
      createdAt: b.createdAt,
      description: b.description,
    }));
  }

  async deleteBackup(backupId: string): Promise<boolean> {
    try {
      const backup = this.db.getBackup(backupId);
      if (!backup) return false;

      // Delete the zip file
      if (fs.existsSync(backup.filePath)) {
        fs.unlinkSync(backup.filePath);
      }

      this.db.deleteBackup(backupId);
      return true;
    } catch {
      return false;
    }
  }

  getBackupInfo(backupId: string): BackupMeta | null {
    const backup = this.db.getBackup(backupId);
    if (!backup) return null;

    return {
      id: backup.id,
      gameId: backup.gameId,
      gameName: backup.gameName,
      filePath: backup.filePath,
      size: backup.size,
      compressedSize: backup.compressedSize,
      fileCount: backup.fileCount,
      version: backup.version,
      createdAt: backup.createdAt,
      description: backup.description,
    };
  }

  private readDirRecursive(dir: string): string[] {
    const results: string[] = [];
    if (!fs.existsSync(dir)) return results;

    const list = fs.readdirSync(dir);
    for (const file of list) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        results.push(...this.readDirRecursive(filePath));
      } else {
        results.push(filePath);
      }
    }
    return results;
  }
}
