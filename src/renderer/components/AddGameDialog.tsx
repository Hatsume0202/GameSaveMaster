import React, { useState } from 'react';
import { X, FolderPlus, AlertCircle } from 'lucide-react';

interface AddGameDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (game: { id: string; name: string; savePath: string }) => Promise<boolean>;
}

export function AddGameDialog({ open, onClose, onAdd }: AddGameDialogProps) {
  const [name, setName] = useState('');
  const [savePath, setSavePath] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSelectDir = async () => {
    try {
      const dir = await window.electronAPI.selectDirectory();
      if (dir) {
        setSavePath(dir);
      }
    } catch { /* ignore */ }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('请输入游戏名称');
      return;
    }
    if (!savePath.trim()) {
      setError('请选择存档路径');
      return;
    }

    const gameId = `custom_${Date.now()}_${name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`;

    setLoading(true);
    try {
      const success = await onAdd({ id: gameId, name: name.trim(), savePath: savePath.trim() });
      if (success) {
        setName('');
        setSavePath('');
        onClose();
      } else {
        setError('添加游戏失败，请重试');
      }
    } catch (err: any) {
      setError(err.message || '添加失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md glass-panel p-6 mx-4 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
              <FolderPlus className="w-5 h-5 text-primary-400" />
            </div>
            <h3 className="text-lg font-semibold text-surface-100">添加自定义游戏</h3>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1.5">
              游戏名称
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="例如：赛博朋克2077"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1.5">
              存档路径
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={savePath}
                onChange={e => setSavePath(e.target.value)}
                placeholder="选择或输入存档文件夹路径"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={handleSelectDir}
                className="btn-secondary whitespace-nowrap"
              >
                浏览...
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20 flex items-start gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              取消
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? '添加中...' : '确认添加'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
