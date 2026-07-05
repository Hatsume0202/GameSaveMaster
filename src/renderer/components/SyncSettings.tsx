import React, { useState, useEffect } from 'react';
import { Cloud, FolderOpen, RefreshCw, CheckCircle, AlertTriangle, X } from 'lucide-react';

interface SyncConfig {
  enabled: boolean;
  destPath: string;
  interval: number;
}

export function SyncSettings() {
  const [config, setConfig] = useState<SyncConfig>({
    enabled: false,
    destPath: '',
    interval: 60,
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    setLoading(true);
    try {
      const savedConfig = await window.electronAPI.getSyncConfig();
      if (savedConfig) {
        setConfig(savedConfig);
      }
    } catch (err) {
      console.error('Failed to load sync config', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDir = async () => {
    try {
      const dir = await window.electronAPI.selectDirectory();
      if (dir) {
        setConfig(prev => ({ ...prev, destPath: dir }));
      }
    } catch { /* ignore */ }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await window.electronAPI.setSyncConfig(config);
      if (result.success) {
        setStatusType('success');
        setStatus('同步设置已保存');
      } else {
        setStatusType('error');
        setStatus(result.error || '保存失败');
      }
    } catch (err: any) {
      setStatusType('error');
      setStatus(err.message || '保存失败');
    } finally {
      setSaving(false);
      setTimeout(() => setStatus(null), 3000);
    }
  };

  const handleSyncNow = async () => {
    if (!config.destPath) {
      setStatusType('error');
      setStatus('请先设置同步目标路径');
      return;
    }
    setSyncing(true);
    try {
      const result = await window.electronAPI.syncNow();
      if (result.success) {
        setStatusType('success');
        setStatus(`同步成功！同步了 ${result.syncedFiles} 个文件`);
      } else {
        setStatusType('error');
        setStatus(result.error || '同步失败');
      }
    } catch (err: any) {
      setStatusType('error');
      setStatus(err.message || '同步失败');
    } finally {
      setSyncing(false);
      setTimeout(() => setStatus(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <RefreshCw className="w-6 h-6 text-primary-500 animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
          <Cloud className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h3 className="font-semibold text-surface-100">本地目录同步</h3>
          <p className="text-xs text-surface-400">将备份同步到指定的本地目录</p>
        </div>
      </div>

      {/* Status Message */}
      {status && (
        <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 text-sm
          ${statusType === 'success'
            ? 'bg-emerald-500/5 border border-emerald-500/20 text-emerald-400'
            : 'bg-red-500/5 border border-red-500/20 text-red-400'
          }`}
        >
          {statusType === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertTriangle className="w-4 h-4" />
          )}
          <span className="flex-1">{status}</span>
          <button onClick={() => setStatus(null)} className="p-0.5 rounded hover:bg-white/5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="space-y-4">
        {/* Enable Sync */}
        <label className="flex items-center gap-3 cursor-pointer">
          <div className={`relative w-11 h-6 rounded-full transition-colors ${
            config.enabled ? 'bg-primary-600' : 'bg-surface-600'
          }`}>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={e => setConfig(prev => ({ ...prev, enabled: e.target.checked }))}
              className="sr-only"
            />
            <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
              config.enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
            }`} />
          </div>
          <span className="text-sm text-surface-200">启用同步功能</span>
        </label>

        {/* Destination Path */}
        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1.5">
            同步目标路径
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={config.destPath}
              onChange={e => setConfig(prev => ({ ...prev, destPath: e.target.value }))}
              placeholder="选择或输入目标文件夹路径"
              className="input-field flex-1"
            />
            <button onClick={handleSelectDir} className="btn-secondary whitespace-nowrap">
              <FolderOpen className="w-4 h-4 mr-1" />
              浏览
            </button>
          </div>
        </div>

        {/* Sync Interval */}
        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1.5">
            同步间隔（分钟）
          </label>
          <input
            type="number"
            value={config.interval}
            onChange={e => setConfig(prev => ({ ...prev, interval: parseInt(e.target.value) || 60 }))}
            min={5}
            max={1440}
            className="input-field w-32"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary"
          >
            {saving ? '保存中...' : '保存设置'}
          </button>
          <button
            onClick={handleSyncNow}
            disabled={syncing || !config.enabled || !config.destPath}
            className="btn-secondary"
          >
            <RefreshCw className={`w-4 h-4 mr-1.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? '同步中...' : '立即同步'}
          </button>
        </div>
      </div>
    </div>
  );
}
