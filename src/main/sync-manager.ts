import fs from 'fs';
import path from 'path';
import { SyncConfig, SyncResult } from '../shared/types';

export class SyncManager {
  private config: SyncConfig;

  constructor(config: SyncConfig) {
    this.config = config;
  }

  async syncToLocal(sourcePath: string): Promise<SyncResult> {
    try {
      if (!this.config.enabled || !this.config.destPath) {
        return { success: false, syncedFiles: 0, totalSize: 0, error: '同步未启用或目标路径未设置' };
      }

      if (!fs.existsSync(sourcePath)) {
        return { success: false, syncedFiles: 0, totalSize: 0, error: `源路径不存在: ${sourcePath}` };
      }

      const destPath = this.config.destPath;
      if (!fs.existsSync(destPath)) {
        fs.mkdirSync(destPath, { recursive: true });
      }

      // Sync files from source to destination
      const synced = this.syncDirectory(sourcePath, destPath);
      
      return {
        success: true,
        syncedFiles: synced.count,
        totalSize: synced.size,
      };
    } catch (error: any) {
      return {
        success: false,
        syncedFiles: 0,
        totalSize: 0,
        error: `同步失败: ${error.message}`,
      };
    }
  }

  private syncDirectory(src: string, dest: string): { count: number; size: number } {
    let count = 0;
    let size = 0;

    if (!fs.existsSync(src)) return { count, size };
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }

    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (const entry of entries) {
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);

      if (entry.isDirectory()) {
        const result = this.syncDirectory(srcPath, destPath);
        count += result.count;
        size += result.size;
      } else {
        // Copy file if source is newer or destination doesn't exist
        const copy = !fs.existsSync(destPath) ||
          fs.statSync(srcPath).mtimeMs > fs.statSync(destPath).mtimeMs;

        if (copy) {
          fs.copyFileSync(srcPath, destPath);
          count++;
          size += fs.statSync(srcPath).size;
        }
      }
    }

    return { count, size };
  }

  updateConfig(config: SyncConfig): void {
    this.config = config;
  }

  getConfig(): SyncConfig {
    return this.config;
  }
}
