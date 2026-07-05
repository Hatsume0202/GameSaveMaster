import React from 'react';
import { Gamepad2, Settings, HardDrive, ArrowLeft, Package } from 'lucide-react';

export type PageView = 'games' | 'backups' | 'settings';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  selectedGameName?: string;
}

export function Layout({ children, currentPage, onNavigate, selectedGameName }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-surface-950">
      {/* Sidebar */}
      <aside className="w-64 glass-panel m-2 rounded-2xl flex flex-col border border-surface-700/30">
        {/* Logo */}
        <div className="p-5 border-b border-surface-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-600/20">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-surface-100 text-sm">GameSaveMaster</h1>
              <p className="text-xs text-surface-400">游戏存档管理器</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          <button
            onClick={() => onNavigate('games')}
            className={`w-full nav-item ${currentPage === 'games' ? 'nav-item-active' : ''}`}
          >
            <Gamepad2 className="w-5 h-5" />
            <span>游戏列表</span>
          </button>

          <button
            onClick={() => onNavigate('backups')}
            className={`w-full nav-item ${currentPage === 'backups' ? 'nav-item-active' : ''}`}
          >
            <Package className="w-5 h-5" />
            <span>备份管理</span>
            {selectedGameName && (
              <span className="ml-auto text-xs text-surface-500 truncate max-w-[80px]">
                {selectedGameName}
              </span>
            )}
          </button>

          <button
            onClick={() => onNavigate('settings')}
            className={`w-full nav-item ${currentPage === 'settings' ? 'nav-item-active' : ''}`}
          >
            <Settings className="w-5 h-5" />
            <span>设置</span>
          </button>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-surface-700/30">
          <div className="flex items-center gap-2 text-surface-500 text-xs">
            <HardDrive className="w-3.5 h-3.5" />
            <span>v1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 m-2 ml-0 overflow-auto">
        <div className="p-6 animate-fade-in">
          {currentPage === 'backups' && selectedGameName && (
            <div className="flex items-center gap-2 mb-6">
              <button
                onClick={() => onNavigate('games')}
                className="btn-ghost p-1.5 rounded-lg"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-xl font-bold text-surface-100">{selectedGameName} - 备份管理</h2>
                <p className="text-sm text-surface-400">管理游戏存档的备份版本</p>
              </div>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
