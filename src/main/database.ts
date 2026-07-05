import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_FILENAME = 'gamesavemaster.db';

export class AppDatabase {
  private db: Database.Database;

  constructor(dbDir: string) {
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    const dbPath = path.join(dbDir, DB_FILENAME);
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.initialize();
  }

  private initialize(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        savePath TEXT NOT NULL,
        platform TEXT NOT NULL DEFAULT 'unknown',
        custom INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS backups (
        id TEXT PRIMARY KEY,
        gameId TEXT NOT NULL,
        gameName TEXT NOT NULL DEFAULT '',
        filePath TEXT NOT NULL,
        size INTEGER NOT NULL DEFAULT 0,
        compressedSize INTEGER NOT NULL DEFAULT 0,
        fileCount INTEGER NOT NULL DEFAULT 0,
        version INTEGER NOT NULL DEFAULT 1,
        createdAt TEXT NOT NULL DEFAULT (datetime('now')),
        description TEXT DEFAULT '',
        FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_backups_gameId ON backups(gameId);
      CREATE INDEX IF NOT EXISTS idx_backups_createdAt ON backups(createdAt DESC);
    `);
  }

  // Games
  getAllGames(): any[] {
    return this.db.prepare('SELECT * FROM games ORDER BY custom ASC, name ASC').all();
  }

  getGame(id: string): any {
    return this.db.prepare('SELECT * FROM games WHERE id = ?').get(id);
  }

  addGame(game: { id: string; name: string; savePath: string; platform: string; custom?: boolean }): void {
    const stmt = this.db.prepare(
      'INSERT OR REPLACE INTO games (id, name, savePath, platform, custom, createdAt) VALUES (?, ?, ?, ?, ?, datetime(\'now\'))'
    );
    stmt.run(game.id, game.name, game.savePath, game.platform, game.custom ? 1 : 0);
  }

  removeGame(id: string): void {
    this.db.prepare('DELETE FROM games WHERE id = ? AND custom = 1').run(id);
  }

  upsertGame(game: { id: string; name: string; savePath: string; platform: string; custom?: boolean }): void {
    const existing = this.getGame(game.id);
    if (!existing) {
      this.addGame(game);
    } else {
      const stmt = this.db.prepare(
        'UPDATE games SET name = ?, savePath = ?, platform = ? WHERE id = ?'
      );
      stmt.run(game.name, game.savePath, game.platform, game.id);
    }
  }

  // Backups
  addBackup(backup: {
    id: string;
    gameId: string;
    gameName: string;
    filePath: string;
    size: number;
    compressedSize: number;
    fileCount: number;
    version: number;
    description?: string;
  }): void {
    const stmt = this.db.prepare(
      `INSERT INTO backups (id, gameId, gameName, filePath, size, compressedSize, fileCount, version, createdAt, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), ?)`
    );
    stmt.run(backup.id, backup.gameId, backup.gameName, backup.filePath,
      backup.size, backup.compressedSize, backup.fileCount, backup.version, backup.description || '');
  }

  getBackups(gameId: string): any[] {
    return this.db.prepare(
      'SELECT * FROM backups WHERE gameId = ? ORDER BY createdAt DESC'
    ).all(gameId);
  }

  getBackup(id: string): any {
    return this.db.prepare('SELECT * FROM backups WHERE id = ?').get(id);
  }

  getAllBackups(): any[] {
    return this.db.prepare('SELECT * FROM backups ORDER BY createdAt DESC').all();
  }

  deleteBackup(id: string): void {
    this.db.prepare('DELETE FROM backups WHERE id = ?').run(id);
  }

  getNextVersion(gameId: string): number {
    const result = this.db.prepare(
      'SELECT COALESCE(MAX(version), 0) + 1 as nextVer FROM backups WHERE gameId = ?'
    ).get(gameId) as any;
    return result?.nextVer || 1;
  }

  // Settings
  getSetting(key: string): string | undefined {
    const row = this.db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as any;
    return row?.value;
  }

  setSetting(key: string, value: string): void {
    this.db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
  }

  close(): void {
    this.db.close();
  }
}
