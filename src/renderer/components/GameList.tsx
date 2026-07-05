import React, { useEffect } from 'react';
import { Search, RefreshCw, Plus } from 'lucide-react';
import { GameCard } from './GameCard';
import { GameItem } from '../hooks/useGames';
import { AddGameDialog } from './AddGameDialog';

interface GameListProps {
  games: GameItem[];
  loading: boolean;
  error: string | null;
  onScan: () => void;
  onBackup: (gameId: string) => void;
  onViewBackups: (gameId: string, gameName: string) => void;
  onAddCustomGame: (game: { id: string; name: string; savePath: string }) => Promise<boolean>;
  backingUp: string | null;
}

export function GameList({
  games,
  loading,
  error,
  onScan,
  onBackup,
  onViewBackups,
  onAddCustomGame,
  backingUp,
}: GameListProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showAddDialog, setShowAddDialog] = React.useState(false);

  useEffect(() => {
    onScan();
  }, []);

  const filteredGames = games.filter(game =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const availableGames = filteredGames.filter(g => g.exists);
  const unavailableGames = filteredGames.filter(g => !g.exists);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-surface-100">游戏列表</h2>
          <p className="text-sm text-surface-400 mt-1">
            管理您的游戏存档，一键备份与恢复
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowAddDialog(true)} className="btn-secondary text-sm">
            <Plus className="w-4 h-4 mr-1.5" />
            添加游戏
          </button>
          <button
            onClick={onScan}
            disabled={loading}
            className="btn-primary text-sm"
          >
            <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? '扫描中...' : '刷新'}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input
          type="text"
          placeholder="搜索游戏..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/5 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && games.length === 0 && (
        <div className="text-center py-20">
          <RefreshCw className="w-10 h-10 text-primary-500 animate-spin mx-auto mb-4" />
          <p className="text-surface-400">正在扫描游戏存档路径...</p>
        </div>
      )}

      {/* Available Games */}
      {!loading && availableGames.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">
            可用游戏 ({availableGames.length})
          </h3>
          <div className="grid gap-3">
            {availableGames.map(game => (
              <GameCard
                key={game.id}
                {...game}
                loading={backingUp === game.id}
                onBackup={onBackup}
                onViewBackups={onViewBackups}
              />
            ))}
          </div>
        </div>
      )}

      {/* Unavailable Games */}
      {!loading && unavailableGames.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">
            未检测到存档 ({unavailableGames.length})
          </h3>
          <div className="grid gap-3">
            {unavailableGames.map(game => (
              <GameCard
                key={game.id}
                {...game}
                onBackup={onBackup}
                onViewBackups={onViewBackups}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && games.length === 0 && (
        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-surface-800 flex items-center justify-center">
            <GamepadIcon className="w-8 h-8 text-surface-500" />
          </div>
          <h3 className="text-surface-300 font-medium mb-2">未检测到游戏</h3>
          <p className="text-surface-500 text-sm mb-4">
            未找到任何预设游戏的存档路径，您可以手动添加
          </p>
          <button onClick={() => setShowAddDialog(true)} className="btn-primary">
            <Plus className="w-4 h-4 mr-1.5" />
            添加自定义游戏
          </button>
        </div>
      )}

      {/* Add Game Dialog */}
      <AddGameDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onAdd={onAddCustomGame}
      />
    </div>
  );
}

function GamepadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
