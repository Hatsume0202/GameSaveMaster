import React from 'react';
import { FolderOpen, Clock, HardDrive, Shield, AlertTriangle, RefreshCw } from 'lucide-react';

interface GameCardProps {
  id: string;
  name: string;
  icon?: string;
  savePath: string;
  exists: boolean;
  lastBackupAt?: string | null;
  loading?: boolean;
  onBackup: (gameId: string) => void;
  onViewBackups: (gameId: string, gameName: string) => void;
}

export function GameCard({
  id,
  name,
  icon,
  savePath,
  exists,
  lastBackupAt,
  loading,
  onBackup,
  onViewBackups,
}: GameCardProps) {
  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return '从未备份';
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return '刚刚';
      if (minutes < 60) return `${minutes}分钟前`;
      if (hours < 24) return `${hours}小时前`;
      if (days < 30) return `${days}天前`;
      return date.toLocaleDateString('zh-CN');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className={`card-hover p-5 ${!exists ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          {/* Game Icon */}
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl
            ${exists
              ? 'bg-surface-700/50 border border-surface-600/30'
              : 'bg-surface-800/50 border border-surface-700/20'
            }`}
          >
            {icon || '🎮'}
          </div>

          {/* Game Info */}
          <div>
            <h3 className="font-semibold text-surface-100 text-lg">{name}</h3>
            <p className="text-sm text-surface-400 mt-0.5 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" />
              <span className="truncate max-w-[260px]" title={savePath}>
                {savePath || '路径未设置'}
              </span>
            </p>
            <div className="flex items-center gap-3 mt-2">
              <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full
                ${exists
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}
              >
                {exists ? (
                  <><Shield className="w-3 h-3" /> 存档可用</>
                ) : (
                  <><AlertTriangle className="w-3 h-3" /> 路径不存在</>
                )}
              </span>
              <span className="text-xs text-surface-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(lastBackupAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => onViewBackups(id, name)}
            className="btn-secondary text-xs"
          >
            <FolderOpen className="w-3.5 h-3.5 mr-1" />
            备份历史
          </button>
          <button
            onClick={() => onBackup(id)}
            disabled={!exists || loading}
            className="btn-primary text-xs"
          >
            {loading ? (
              <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
            ) : (
              <Shield className="w-3.5 h-3.5 mr-1" />
            )}
            {loading ? '备份中...' : '一键备份'}
          </button>
        </div>
      </div>
    </div>
  );
}
