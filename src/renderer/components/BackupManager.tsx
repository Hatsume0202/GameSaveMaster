import React, { useEffect, useState } from 'react';
import { RefreshCw, Shield, HardDrive, Clock, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { BackupList } from './BackupList';
import { useBackups, BackupItem } from '../hooks/useBackups';

interface BackupManagerProps {
  gameId: string;
  gameName: string;
  onBack: () => void;
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

function ConfirmDialog({ open, title, message, onConfirm, onCancel, loading }: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="glass-panel p-6 mx-4 max-w-sm w-full animate-slide-up">
        <h3 className="text-lg font-semibold text-surface-100 mb-2">{title}</h3>
        <p className="text-surface-400 text-sm mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="btn-secondary" disabled={loading}>取消</button>
          <button onClick={onConfirm} className="btn-danger" disabled={loading}>
            {loading ? '处理中...' : '确认'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function BackupManager({ gameId, gameName, onBack }: BackupManagerProps) {
  const { backups, loading, loadBackups, deleteBackup } = useBackups();
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    if (gameId) {
      loadBackups(gameId);
    }
  }, [gameId]);

  const handleBackup = async () => {
    setBackingUp(true);
    setStatus(null);
    try {
      const result = await window.electronAPI.backupGame(gameId);
      if (result.success) {
        setStatus({ type: 'success', message: `备份成功！压缩后大小: ${formatFileSize(result.compressedSize || 0)}` });
        await loadBackups(gameId);
      } else {
        setStatus({ type: 'error', message: result.error || '备份失败' });
      }
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || '备份失败' });
    } finally {
      setBackingUp(false);
    }
  };

  const handleRestore = async (backupId: string) => {
    setRestoring(backupId);
    setStatus(null);
    try {
      const result = await window.electronAPI.restoreBackup(backupId);
      if (result.success) {
        setStatus({
          type: 'success',
          message: `恢复成功！已恢复 ${result.restoredFiles} 个文件。原存档已自动备份。`,
        });
      } else {
        setStatus({ type: 'error', message: result.error || '恢复失败' });
      }
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || '恢复失败' });
    } finally {
      setRestoring(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setDeleting(confirmDelete);
    try {
      const success = await deleteBackup(confirmDelete, gameId);
      if (success) {
        setStatus({ type: 'success', message: '备份已删除' });
      } else {
        setStatus({ type: 'error', message: '删除失败' });
      }
    } catch {
      setStatus({ type: 'error', message: '删除失败' });
    } finally {
      setDeleting(null);
      setConfirmDelete(null);
    }
  };

  return (
    <div>
      {/* Status Message */}
      {status && (
        <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 text-sm animate-slide-up
          ${status.type === 'success'
            ? 'bg-emerald-500/5 border border-emerald-500/20 text-emerald-400'
            : 'bg-red-500/5 border border-red-500/20 text-red-400'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          )}
          <span className="flex-1">{status.message}</span>
          <button onClick={() => setStatus(null)} className="p-0.5 rounded hover:bg-white/5">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={handleBackup}
          disabled={backingUp}
          className="btn-primary"
        >
          <Shield className={`w-4 h-4 mr-1.5 ${backingUp ? 'animate-pulse' : ''}`} />
          {backingUp ? '备份中...' : '一键备份'}
        </button>
        <button
          onClick={() => loadBackups(gameId)}
          disabled={loading}
          className="btn-secondary"
        >
          <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </button>
      </div>

      {/* Backup Stats */}
      {backups.length > 0 && (
        <div className="flex items-center gap-6 mb-6 p-4 rounded-xl bg-surface-800/30 border border-surface-700/30">
          <div className="flex items-center gap-2 text-surface-300">
            <Package className="w-4 h-4 text-primary-400" />
            <span className="text-sm">共 <strong className="text-surface-100">{backups.length}</strong> 个备份</span>
          </div>
          <div className="flex items-center gap-2 text-surface-300">
            <HardDrive className="w-4 h-4 text-primary-400" />
            <span className="text-sm">最新: {formatDate(backups[0]?.createdAt)}</span>
          </div>
        </div>
      )}

      {/* Backup List */}
      <BackupList
        backups={backups}
        loading={loading}
        gameName={gameName}
        onRestore={(id) => handleRestore(id)}
        onDelete={(id) => setConfirmDelete(id)}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="删除备份"
        message="确定要删除这个备份吗？此操作不可恢复。"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDelete(null)}
        loading={!!deleting}
      />
    </div>
  );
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

function Package({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}
