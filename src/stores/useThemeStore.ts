import { create } from 'zustand';

export type StorefrontTheme = 'light' | 'dark';

const STORAGE_KEY = 'adwika_user_theme';

function getInitialTheme(): StorefrontTheme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

interface ThemeState {
  theme: StorefrontTheme;
  setTheme: (theme: StorefrontTheme) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: getInitialTheme(),
  setTheme: (theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
    set({ theme });
  },
  toggleTheme: () =>
    set((state) => {
      const next: StorefrontTheme = state.theme === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return { theme: next };
    }),
}));
