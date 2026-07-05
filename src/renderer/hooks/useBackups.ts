import { useState, useCallback } from 'react';

export interface BackupItem {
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

export function useBackups() {
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBackups = useCallback(async (gameId: string) => {
    if (!gameId) {
      setBackups([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await window.electronAPI.listBackups(gameId);
      if (result.success) {
        setBackups(result.backups);
      } else {
        setError(result.error || '加载备份列表失败');
      }
    } catch (err: any) {
      setError(err.message || '加载备份列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteBackup = useCallback(async (backupId: string, gameId: string) => {
    try {
      const result = await window.electronAPI.deleteBackup(backupId);
      if (result.success) {
        setBackups(prev => prev.filter(b => b.id !== backupId));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  return { backups, loading, error, loadBackups, deleteBackup };
}
