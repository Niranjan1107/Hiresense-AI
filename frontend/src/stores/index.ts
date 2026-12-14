import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Theme, Language } from '../types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authChecked: boolean;
  setUser: (user: User, token?: string | null) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setAuthChecked: (checked: boolean) => void;
  updateUser: (partial: Partial<User>) => void;
}

interface AppState {
  theme: Theme;
  language: Language;
  sidebarOpen: boolean;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

interface NotificationState {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
  incrementUnread: () => void;
  clearUnread: () => void;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  authChecked: false,

  setUser: (user, token = null) =>
    set({
      user,
      accessToken: token ?? get().accessToken,
      isAuthenticated: true,
      isLoading: false,
      authChecked: true,
    }),

  logout: () =>
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      authChecked: true,
    }),

  setLoading: (loading) => set({ isLoading: loading }),
  setAuthChecked: (checked) => set({ authChecked: checked }),

  updateUser: (partial) => {
    const current = get().user;
    if (current) set({ user: { ...current, ...partial } });
  },
}));

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: 'en',
      sidebarOpen: true,

      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setLanguage: (lang) => set({ language: lang }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: 'hiresense-app' }
  )
);

export const useNotificationStore = create<NotificationState>()((set) => ({
  unreadCount: 0,
  setUnreadCount: (count) => set({ unreadCount: count }),
  incrementUnread: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),
  clearUnread: () => set({ unreadCount: 0 }),
}));
