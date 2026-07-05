# GameSaveMaster 🎮

跨平台游戏存档管理器 —— 一键备份、恢复和管理您的游戏存档。

![版本](https://img.shields.io/badge/版本-1.0.0-blue)
![技术栈](https://img.shields.io/badge/技术栈-Electron%20%7C%20React%20%7C%20TypeScript-green)
![许可证](https://img.shields.io/badge/许可证-MIT-orange)

## ✨ 功能特性

- **🔍 自动扫描** - 自动检测常见游戏的存档位置（支持泰拉瑞亚、星露谷物语、我的世界、黑暗之魂等热门游戏）
- **💾 一键备份** - 快速备份选中游戏的存档，自动压缩为 ZIP 格式
- **🔄 存档恢复** - 从备份中恢复存档到原始位置，恢复前自动创建安全备份
- **📚 版本管理** - 显示完整的备份历史，支持多版本管理和回溯
- **☁️ 本地目录同步** - 支持将备份同步到指定的本地目录
- **📁 自定义支持** - 支持用户手动添加任意游戏的存档路径
- **🎨 美观界面** - 深色游戏主题风格，响应式设计，流畅动画

## 🎯 支持的游戏

| 游戏 | 平台支持 |
|------|---------|
| 🎮 泰拉瑞亚 (Terraria) | Windows / Linux / macOS |
| 🌾 星露谷物语 (Stardew Valley) | Windows / Linux / macOS |
| ⛏️ 我的世界 (Minecraft) | Windows / Linux / macOS |
| ⚔️ 黑暗之魂 (Dark Souls) | Windows |
| 🔥 黑暗之魂 III (Dark Souls III) | Windows |
| 🗡️ 艾尔登法环 (Elden Ring) | Windows |
| 💻 赛博朋克2077 (Cyberpunk 2077) | Windows |
| 🐺 巫师3：狂猎 (The Witcher 3) | Windows / Linux |

> 支持通过自定义游戏功能添加更多游戏。

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- npm >= 8

### 安装

```bash
# 克隆仓库
git clone https://github.com/Hatsume0202/GameSaveMaster.git
cd GameSaveMaster

# 安装依赖
npm install

# 开发模式运行
npm run electron:dev

# 构建
npm run build

# 启动应用
npm start
```

### 打包分发

```bash
# 打包为可分发版本
npm run dist
```

## 📖 使用说明

### 首次使用

1. 启动应用后，点击"刷新"按钮扫描游戏存档路径
2. 系统会自动检测已安装游戏的存档位置
3. 如果游戏未被自动识别，可以点击"添加游戏"手动指定

### 备份存档

1. 在游戏列表中找到要备份的游戏
2. 点击"一键备份"按钮
3. 备份完成后会显示压缩大小和文件数
4. 可在"备份管理"中查看所有备份版本

### 恢复存档

1. 在游戏列表中点击游戏的"备份历史"按钮
2. 选择要恢复的备份版本
3. 点击"恢复"按钮
4. 系统会自动创建当前存档的安全备份后再恢复

### 同步设置

1. 进入"设置"页面
2. 配置本地目录同步路径
3. 启用同步功能并设置同步间隔
4. 可点击"立即同步"手动触发同步

## 🛠️ 技术栈

- **Electron** - 跨平台桌面应用框架
- **React 18** - 用户界面库
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Tailwind CSS** - 样式框架
- **better-sqlite3** - 备份元数据存储
- **adm-zip** - ZIP 压缩/解压
- **lucide-react** - 图标库

## 📁 项目结构

```
GameSaveMaster/
├── src/
│   ├── main/              # Electron 主进程
│   │   ├── index.ts       # 应用入口
│   │   ├── window.ts      # 窗口管理
│   │   ├── preload.ts     # 预加载脚本
│   │   ├── ipc-handlers.ts # IPC 通信
│   │   ├── backup-manager.ts # 备份核心逻辑
│   │   ├── game-scanner.ts  # 游戏扫描
│   │   ├── sync-manager.ts  # 同步管理
│   │   └── database.ts    # SQLite 数据库
│   ├── renderer/          # React 渲染进程
│   │   ├── App.tsx        # 主应用组件
│   │   ├── main.tsx       # 渲染入口
│   │   ├── components/    # UI 组件
│   │   │   ├── Layout.tsx
│   │   │   ├── GameList.tsx
│   │   │   ├── GameCard.tsx
│   │   │   ├── BackupList.tsx
│   │   │   ├── BackupManager.tsx
│   │   │   ├── Settings.tsx
│   │   │   ├── SyncSettings.tsx
│   │   │   ├── AddGameDialog.tsx
│   │   │   └── Toast.tsx
│   │   └── hooks/         # React Hooks
│   │       ├── useGames.ts
│   │       ├── useBackups.ts
│   │       └── useToast.ts
│   └── shared/            # 共享模块
│       ├── types.ts
│       └── constants.ts
├── backups/               # 备份存储目录
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 📋 开发计划

- [ ] 云存储同步（支持 Google Drive、OneDrive 等）
- [ ] 增量备份（只备份修改过的文件）
- [ ] 定时自动备份
- [ ] 存档差异对比
- [ ] 更多游戏预设支持
- [ ] 多语言支持
- [ ] 存档导入/导出

## 📄 许可证

MIT License © 2024 GameSaveMaster
