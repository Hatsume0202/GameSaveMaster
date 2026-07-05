import React from 'react';
import {
  Archive,
  Download,
  Trash2,
  FileText,
  Calendar,
  HardDrive,
  Package,
} from 'lucide-react';
import { BackupItem } from '../hooks/useBackups';

interface BackupListProps {
  backups: BackupItem[];
  loading: boolean;
  gameName: string;
  onRestore: (backupId: string) => void;
  onDelete: (backupId: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

export function BackupList({ backups, loading, gameName, onRestore, onDelete }: BackupListProps) {
  if (loading) {
    return (
      <div className="text-center py-16">
        <Package className="w-10 h-10 text-primary-500 animate-pulse mx-auto mb-4" />
        <p className="text-surface-400">加载备份列表...</p>
      </div>
    );
  }

  if (backups.length === 0) {
    return (
      <div className="text-center py-16 card p-10">
        <Archive className="w-14 h-14 text-surface-600 mx-auto mb-4" />
        <h3 className="text-surface-300 font-medium text-lg mb-2">暂无备份</h3>
        <p className="text-surface-500 text-sm max-w-sm mx-auto">
          还没有为{gameName}创建过备份，返回游戏列表点击"一键备份"开始保护您的存档。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {backups.map((backup, index) => (
        <div
          key={backup.id}
          className="card p-4 animate-slide-up"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4">
              {/* Version Badge */}
              <div className="w-12 h-12 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary-400 font-bold text-sm">v{backup.version}</span>
              </div>

              {/* Backup Info */}
              <div>
                <h4 className="font-medium text-surface-100">
                  备份版本 #{backup.version}
                  {index === 0 && (
                    <span className="ml-2 badge-success text-xs">最新</span>
                  )}
                </h4>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-surface-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(backup.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5" />
                    {formatFileSize(backup.size)} → {formatFileSize(backup.compressedSize)}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    {backup.fileCount} 个文件
                  </span>
                </div>
                {backup.description && (
                  <p className="text-xs text-surface-500 mt-1">{backup.description}</p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => onRestore(backup.id)}
                className="btn-success text-xs"
                title="恢复此备份"
              >
                <Download className="w-3.5 h-3.5 mr-1" />
                恢复
              </button>
              <button
                onClick={() => onDelete(backup.id)}
                className="btn-ghost text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10"
                title="删除备份"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Compression Ratio Bar */}
          {backup.size > 0 && (
            <div className="mt-3 pt-3 border-t border-surface-700/30">
              <div className="flex items-center gap-2 text-xs text-surface-500">
                <span>压缩率</span>
                <div className="flex-1 h-1.5 bg-surface-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full"
                    style={{
                      width: `${Math.min(100, ((backup.size - backup.compressedSize) / backup.size) * 100)}%`,
                    }}
                  />
                </div>
                <span>{Math.round((1 - backup.compressedSize / backup.size) * 100)}%</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
