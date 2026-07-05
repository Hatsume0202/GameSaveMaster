import os from 'os';
import path from 'path';
import fs from 'fs';
import { PRESET_GAMES } from '../shared/constants';
import { DetectedGame, Game, Platform } from '../shared/types';
import { AppDatabase } from './database';

export class GameScanner {
  private platform: Platform;
  private db: AppDatabase;

  constructor(db: AppDatabase) {
    this.platform = this.detectPlatform();
    this.db = db;
  }

  private detectPlatform(): Platform {
    const platform = os.platform();
    if (platform === 'win32') return 'windows';
    if (platform === 'linux') return 'linux';
    if (platform === 'darwin') return 'macos';
    return 'unknown';
  }

  private resolvePath(template: string): string | null {
    if (!template) return null;

    let resolved = template;

    // Windows environment variables
    if (process.env.USERPROFILE) {
      resolved = resolved.replace(/%USERPROFILE%/g, process.env.USERPROFILE);
    }
    if (process.env.APPDATA) {
      resolved = resolved.replace(/%APPDATA%/g, process.env.APPDATA);
    }
    if (process.env.LOCALAPPDATA) {
      resolved = resolved.replace(/%LOCALAPPDATA%/g, process.env.LOCALAPPDATA);
    }

    // Unix home directory
    resolved = resolved.replace(/^~/, os.homedir());

    return resolved;
  }

  scanPresetGames(): DetectedGame[] {
    const detected: DetectedGame[] = [];

    for (const preset of PRESET_GAMES) {
      const pathTemplate = preset.paths[this.platform];
      if (!pathTemplate) {
        detected.push({
          id: preset.id,
          name: preset.name,
          savePath: '',
          exists: false,
          platform: this.platform,
          icon: preset.icon,
        });
        continue;
      }

      const resolvedPath = this.resolvePath(pathTemplate);
      if (!resolvedPath) {
        detected.push({
          id: preset.id,
          name: preset.name,
          savePath: pathTemplate,
          exists: false,
          platform: this.platform,
          icon: preset.icon,
        });
        continue;
      }

      const exists = fs.existsSync(resolvedPath);

      detected.push({
        id: preset.id,
        name: preset.name,
        savePath: resolvedPath,
        exists,
        platform: this.platform,
        icon: preset.icon,
      });
    }

    return detected;
  }

  scanCustomGames(): Game[] {
    return this.db.getAllGames()
      .filter((g: any) => g.custom === 1)
      .map((g: any) => ({
        id: g.id,
        name: g.name,
        savePath: g.savePath,
        platform: g.platform as Platform,
        custom: true,
        createdAt: g.createdAt,
      }));
  }

  scanAll(): DetectedGame[] {
    const presets = this.scanPresetGames();
    const customs = this.scanCustomGames();

    // Check if custom games exist
    const customDetected: DetectedGame[] = customs.map(g => ({
      id: g.id,
      name: g.name,
      savePath: g.savePath,
      exists: fs.existsSync(g.savePath),
      platform: this.platform,
      icon: '📁',
    }));

    // Merge: custom games override presets with same ID
    const merged = [...presets];
    for (const custom of customDetected) {
      const idx = merged.findIndex(m => m.id === custom.id);
      if (idx >= 0) {
        merged[idx] = custom;
      } else {
        merged.push(custom);
      }
    }

    return merged;
  }

  getPlatform(): Platform {
    return this.platform;
  }
}
