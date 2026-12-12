export type AppId =
  | 'phone'
  | 'messages'
  | 'camera'
  | 'gallery'
  | 'music'
  | 'notes'
  | 'clock'
  | 'weather'
  | 'calculator'
  | 'settings';

export type MaterialSeedId = 'sage' | 'terracotta' | 'cobalt' | 'obsidian';

export type SpringProfileId = 'fluid' | 'snappy' | 'silky';

export type LauncherStyleId = 'flow' | 'grid' | 'focus';

export interface MaterialPalette {
  id: MaterialSeedId;
  name: string;
  wallpaperUrl: string;
  light: {
    primary: string;
    onPrimary: string;
    primaryContainer: string;
    onPrimaryContainer: string;
    secondaryContainer: string;
    surface: string;
    surfaceContainer: string;
    surfaceContainerHigh: string;
    onSurface: string;
    onSurfaceVariant: string;
    outline: string;
    accentSoft: string;
  };
  dark: {
    primary: string;
    onPrimary: string;
    primaryContainer: string;
    onPrimaryContainer: string;
    secondaryContainer: string;
    surface: string;
    surfaceContainer: string;
    surfaceContainerHigh: string;
    onSurface: string;
    onSurfaceVariant: string;
    outline: string;
    accentSoft: string;
  };
}

export interface AppDefinition {
  id: AppId;
  name: string;
  category: 'Communication' | 'Creativity' | 'Productivity' | 'Utilities';
  docked?: boolean;
  badgeCount?: number;
  iconBgLight: string;
  iconBgDark: string;
  iconTintLight: string;
  iconTintDark: string;
}

export interface OSNotification {
  id: string;
  appId: AppId;
  appName: string;
  title: string;
  body: string;
  timestamp: string;
  group: 'Priority' | 'Updates';
  unread: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  pinned: boolean;
  tint: 'default' | 'sage' | 'amber' | 'sky';
}

export interface MessageThread {
  id: string;
  contactName: string;
  initials: string;
  role: string;
  lastActive: string;
  unread: boolean;
  messages: {
    id: string;
    sender: 'me' | 'them';
    text: string;
    time: string;
  }[];
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  bpm: number;
  baseFreq: number;
  chord: number[];
  accentColor: string;
}

export interface QuickSettingsState {
  wifi: boolean;
  bluetooth: boolean;
  cellular: boolean;
  airplane: boolean;
  flashlight: boolean;
  focusMode: boolean;
  hotspot: boolean;
  autoRotate: boolean;
}

export interface DynamicCapsuleState {
  mode: 'idle' | 'music' | 'timer' | 'call' | 'notification';
  expanded: boolean;
  callContact?: string;
  callSeconds?: number;
}
