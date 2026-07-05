import React, { useState, useEffect } from 'react';
import { Settings2, FolderOpen, Gamepad2, Trash2, FolderPlus, ExternalLink } from 'lucide-react';
import { SyncSettings } from './SyncSettings';

interface CustomGame {
  id: string;
  name: string;
  savePath: string;
  platform: string;
  custom: boolean;
  createdAt: string;
}

export function Settings() {
  const [customGames, setCustomGames] = useState<CustomGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    loadCustomGames();
  }, []);

  const loadCustomGames = async () => {
    setLoading(true);
    try {
      const result = await window.electronAPI.getCustomGames();
      if (result.success) {
        setCustomGames(result.games);
      }
    } catch {
      console.error('Failed to load custom games');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveGame = async (gameId: string) => {
    try {
      const result = await window.electronAPI.removeCustomGame(gameId);
      if (result.success) {
        setCustomGames(prev => prev.filter(g => g.id !== gameId));
        setStatus('游戏已移除');
      } else {
        setStatus(result.error || '移除失败');
      }
    } catch (err: any) {
      setStatus(err.message || '移除失败');
    }
    setTimeout(() => setStatus(null), 3000);
  };

  const handleOpenDir = async () => {
    try {
      await window.electronAPI.openBackupDir();
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-surface-100">设置</h2>
        <p className="text-sm text-surface-400 mt-1">管理应用设置和自定义游戏</p>
      </div>

      {/* Status */}
      {status && (
        <div className="mb-6 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 text-sm">
          {status}
        </div>
      )}

      <div className="space-y-6">
        {/* Sync Settings */}
        <section>
          <SyncSettings />
        </section>

        {/* Custom Games Management */}
        <section className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-semibold text-surface-100">自定义游戏管理</h3>
              <p className="text-xs text-surface-400">管理您手动添加的游戏存档路径</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-surface-400 text-sm">加载中...</div>
          ) : customGames.length === 0 ? (
            <div className="text-center py-8 text-surface-500">
              <FolderPlus className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">暂无自定义游戏</p>
              <p className="text-xs mt-1">在游戏列表页面添加自定义游戏</p>
            </div>
          ) : (
            <div className="space-y-2">
              {customGames.map(game => (
                <div
                  key={game.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-800/50 border border-surface-700/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-surface-700/50 flex items-center justify-center text-sm">
                      📁
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-surface-200">{game.name}</p>
                      <p className="text-xs text-surface-500 truncate max-w-[300px]">{game.savePath}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveGame(game.id)}
                    className="btn-ghost text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2"
                    title="移除此游戏"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Backup Directory */}
        <section className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <FolderOpen className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-surface-100">备份存储目录</h3>
              <p className="text-xs text-surface-400">查看和管理备份文件存储位置</p>
            </div>
          </div>
          <button onClick={handleOpenDir} className="btn-secondary text-sm">
            <ExternalLink className="w-4 h-4 mr-1.5" />
            打开备份目录
          </button>
        </section>

        {/* About */}
        <section className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
              <Settings2 className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-surface-100">关于 GameSaveMaster</h3>
              <p className="text-xs text-surface-400">跨平台游戏存档管理器</p>
            </div>
          </div>
          <div className="space-y-2 text-sm text-surface-400">
            <p>版本：1.0.0</p>
            <p>技术栈：Electron + React + TypeScript + Vite + Tailwind CSS</p>
            <p>功能：游戏存档自动扫描、一键备份与恢复、多版本管理、本地目录同步</p>
          </div>
        </section>
      </div>
    </div>
  );
}
