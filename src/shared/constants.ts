export const IPC_CHANNELS = {
  SCAN_GAMES: 'scan-games',
  BACKUP_GAME: 'backup-game',
  RESTORE_BACKUP: 'restore-backup',
  LIST_BACKUPS: 'list-backups',
  DELETE_BACKUP: 'delete-backup',
  ADD_CUSTOM_GAME: 'add-custom-game',
  REMOVE_CUSTOM_GAME: 'remove-custom-game',
  GET_CUSTOM_GAMES: 'get-custom-games',
  GET_SYNC_CONFIG: 'get-sync-config',
  SET_SYNC_CONFIG: 'set-sync-config',
  SYNC_NOW: 'sync-now',
  GET_BACKUP_INFO: 'get-backup-info',
  SELECT_DIRECTORY: 'select-directory',
  GET_APP_VERSION: 'get-app-version',
  OPEN_BACKUP_DIR: 'open-backup-dir',
} as const;

export const PRESET_GAMES = [
  {
    id: 'terraria',
    name: '泰拉瑞亚 (Terraria)',
    icon: '🎮',
    paths: {
      windows: '%USERPROFILE%\\Documents\\My Games\\Terraria',
      linux: '~/.local/share/Terraria',
      macos: '~/Library/Application Support/Terraria',
    },
  },
  {
    id: 'stardew-valley',
    name: '星露谷物语 (Stardew Valley)',
    icon: '🌾',
    paths: {
      windows: '%APPDATA%\\StardewValley\\Saves',
      linux: '~/.config/StardewValley/Saves',
      macos: '~/.config/StardewValley/Saves',
    },
  },
  {
    id: 'minecraft',
    name: '我的世界 (Minecraft)',
    icon: '⛏️',
    paths: {
      windows: '%APPDATA%\\.minecraft\\saves',
      linux: '~/.minecraft/saves',
      macos: '~/Library/Application Support/minecraft/saves',
    },
  },
  {
    id: 'dark-souls',
    name: '黑暗之魂 (Dark Souls)',
    icon: '⚔️',
    paths: {
      windows: '%USERPROFILE%\\Documents\\NBGI\\DarkSouls',
      linux: '',
      macos: '',
    },
  },
  {
    id: 'dark-souls-3',
    name: '黑暗之魂 III (Dark Souls III)',
    icon: '🔥',
    paths: {
      windows: '%APPDATA%\\DarkSoulsIII',
      linux: '',
      macos: '',
    },
  },
  {
    id: 'elden-ring',
    name: '艾尔登法环 (Elden Ring)',
    icon: '🗡️',
    paths: {
      windows: '%APPDATA%\\EldenRing',
      linux: '',
      macos: '',
    },
  },
  {
    id: 'cyberpunk2077',
    name: '赛博朋克2077 (Cyberpunk 2077)',
    icon: '💻',
    paths: {
      windows: '%USERPROFILE%\\Documents\\CD Projekt Red\\Cyberpunk 2077',
      linux: '',
      macos: '',
    },
  },
  {
    id: 'witcher-3',
    name: '巫师3：狂猎 (The Witcher 3)',
    icon: '🐺',
    paths: {
      windows: '%USERPROFILE%\\Documents\\The Witcher 3\\gamesaves',
      linux: '~/.local/share/wineprefixes/witcher3/drive_c/users/steamuser/Documents/The Witcher 3/gamesaves',
      macos: '',
    },
  },
] as const;

export const GAME_ICONS: Record<string, string> = {
  terraria: '🎮',
  'stardew-valley': '🌾',
  minecraft: '⛏️',
  'dark-souls': '⚔️',
  'dark-souls-3': '🔥',
  'elden-ring': '🗡️',
  cyberpunk2077: '💻',
  'witcher-3': '🐺',
};
