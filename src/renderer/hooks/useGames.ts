import { useState, useCallback } from 'react';

export interface GameItem {
  id: string;
  name: string;
  savePath: string;
  exists: boolean;
  platform: string;
  icon?: string;
  custom?: boolean;
  lastBackupAt?: string | null;
}

export function useGames() {
  const [games, setGames] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scanGames = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await window.electronAPI.scanGames();
      if (result.success) {
        setGames(result.games);
      } else {
        setError(result.error || '扫描游戏失败');
      }
    } catch (err: any) {
      setError(err.message || '扫描游戏失败');
    } finally {
      setLoading(false);
    }
  }, []);

  return { games, loading, error, scanGames, setGames };
}
