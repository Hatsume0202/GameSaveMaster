import React, { useState, useCallback, useRef } from 'react';
import { Layout, PageView } from './components/Layout';
import { GameList } from './components/GameList';
import { BackupManager } from './components/BackupManager';
import { Settings } from './components/Settings';
import { Toast } from './components/Toast';
import { useToast } from './hooks/useToast';
import { useGames, GameItem } from './hooks/useGames';

function App() {
  const [currentPage, setCurrentPage] = useState<PageView>('games');
  const [selectedGame, setSelectedGame] = useState<{ id: string; name: string } | null>(null);
  const [backingUp, setBackingUp] = useState<string | null>(null);
  const { toasts, addToast, removeToast } = useToast();
  const { games, loading, error, scanGames, setGames } = useGames();

  const handleBackup = useCallback(async (gameId: string) => {
    setBackingUp(gameId);
    try {
      const result = await window.electronAPI.backupGame(gameId);
      if (result.success) {
        addToast({
          type: 'success',
          title: '备份成功',
          message: `已成功备份 ${result.compressedSize ? formatSize(result.compressedSize) : ''}`,
        });
        // Refresh games to update last backup time
        const scanResult = await window.electronAPI.scanGames();
        if (scanResult.success) {
          setGames(scanResult.games);
        }
      } else {
        addToast({
          type: 'error',
          title: '备份失败',
          message: result.error || '未知错误',
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: '备份失败',
        message: err.message,
      });
    } finally {
      setBackingUp(null);
    }
  }, [addToast, setGames]);

  const handleViewBackups = useCallback((gameId: string, gameName: string) => {
    setSelectedGame({ id: gameId, name: gameName });
    setCurrentPage('backups');
  }, []);

  const handleAddCustomGame = useCallback(async (game: { id: string; name: string; savePath: string }) => {
    try {
      const result = await window.electronAPI.addCustomGame(game);
      if (result.success) {
        addToast({
          type: 'success',
          title: '添加成功',
          message: `已添加游戏: ${game.name}`,
        });
        // Refresh game list
        await scanGames();
        return true;
      } else {
        addToast({
          type: 'error',
          title: '添加失败',
          message: result.error || '未知错误',
        });
        return false;
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: '添加失败',
        message: err.message,
      });
      return false;
    }
  }, [addToast, scanGames]);

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={(page) => {
        setCurrentPage(page);
        if (page === 'games') {
          setSelectedGame(null);
        }
      }}
      selectedGameName={selectedGame?.name}
    >
      {currentPage === 'games' && (
        <GameList
          games={games}
          loading={loading}
          error={error}
          onScan={scanGames}
          onBackup={handleBackup}
          onViewBackups={handleViewBackups}
          onAddCustomGame={handleAddCustomGame}
          backingUp={backingUp}
        />
      )}

      {currentPage === 'backups' && selectedGame && (
        <BackupManager
          gameId={selectedGame.id}
          gameName={selectedGame.name}
          onBack={() => {
            setCurrentPage('games');
            setSelectedGame(null);
          }}
        />
      )}

      {currentPage === 'settings' && <Settings />}

      <Toast toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
}

export default App;
