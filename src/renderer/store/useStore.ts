import { create } from 'zustand';

// ─── Theme ───
export interface ThemeConfig {
  primary: string;
  accent: string;
  bg: string;
  surface: string;
  text: string;
  textDim: string;
  font: string;
  radius: string;
  glass: string;
  glow: string;
}

const defaultTheme: ThemeConfig = {
  primary: '#8b5cf6',
  accent: '#a78bfa',
  bg: '#0a0a0f',
  surface: '#141420',
  text: '#e4e4e7',
  textDim: '#71717a',
  font: 'Inter',
  radius: '10px',
  glass: '16px',
  glow: '0 0 40px rgba(139, 92, 246, 0.15)',
};

// ─── Player State ───
export interface PlayerState {
  playing: boolean;
  animeId: string;
  animeName: string;
  animePoster: string;
  episodeId: string;
  episodeNumber: number;
  streamUrl: string;
  subtitles: Array<{ lang: string; url: string; label?: string }>;
  category: 'sub' | 'dub' | 'raw';
  serverName: string;
  miniPlayer: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  fullscreen: boolean;
}

// ─── Watchlist ───
export interface WatchlistItem {
  animeId: string;
  name: string;
  poster: string;
  addedAt: number;
}

// ─── Watch History ───
export interface HistoryItem {
  animeId: string;
  animeName: string;
  poster: string;
  episodeNumber: number;
  episodeId: string;
  watchedAt: number;
  progress: number;
}

interface AppStore {
  theme: ThemeConfig;
  setTheme: (t: Partial<ThemeConfig>) => void;
  resetTheme: () => void;

  player: PlayerState;
  setPlayerState: (s: Partial<PlayerState>) => void;

  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;

  watchlist: WatchlistItem[];
  addToWatchlist: (item: WatchlistItem) => void;
  removeFromWatchlist: (id: string) => void;

  history: HistoryItem[];
  addToHistory: (item: HistoryItem) => void;
  clearHistory: () => void;
}

const load = <T>(key: string, fb: T): T => {
  try { const v = localStorage.getItem(`af:${key}`); return v ? JSON.parse(v) : fb; } catch { return fb; }
};
const save = (key: string, v: unknown) => localStorage.setItem(`af:${key}`, JSON.stringify(v));

export const useStore = create<AppStore>((set, get) => ({
  theme: load('theme', defaultTheme),
  setTheme: (p) => { const n = { ...get().theme, ...p }; save('theme', n); set({ theme: n }); },
  resetTheme: () => { save('theme', defaultTheme); set({ theme: defaultTheme }); },

  player: {
    playing: false, animeId: '', animeName: '', animePoster: '', episodeId: '',
    episodeNumber: 0, streamUrl: '', subtitles: [], category: load('cat', 'sub') as 'sub' | 'dub',
    serverName: load('srv', 'hd-1'), miniPlayer: false, volume: load('vol', 0.8),
    currentTime: 0, duration: 0, fullscreen: false,
  },
  setPlayerState: (p) => {
    const n = { ...get().player, ...p };
    if (p.volume !== undefined) save('vol', p.volume);
    if (p.category) save('cat', p.category);
    if (p.serverName) save('srv', p.serverName);
    set({ player: n });
  },

  sidebarCollapsed: false,
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

  watchlist: load('watchlist', []),
  addToWatchlist: (item) => { const l = [...get().watchlist, item]; save('watchlist', l); set({ watchlist: l }); },
  removeFromWatchlist: (id) => { const l = get().watchlist.filter(w => w.animeId !== id); save('watchlist', l); set({ watchlist: l }); },

  history: load('history', []),
  addToHistory: (item) => {
    const rest = get().history.filter(h => !(h.animeId === item.animeId && h.episodeNumber === item.episodeNumber));
    const l = [item, ...rest].slice(0, 200);
    save('history', l); set({ history: l });
  },
  clearHistory: () => { save('history', []); set({ history: [] }); },
}));
