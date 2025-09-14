import { create } from 'zustand';

interface ThemeState {
  darkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (value: boolean) => void;
}

const getInitialDarkMode = () => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('darkMode');
    if (stored !== null) return stored === 'true';
    // Optionnel : détecter le thème système
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
};

export const useThemeStore = create<ThemeState>((set) => ({
  darkMode: getInitialDarkMode(),
  toggleDarkMode: () =>
    set((state) => {
      const newValue = !state.darkMode;
      localStorage.setItem('darkMode', String(newValue));
      return { darkMode: newValue };
    }),
  setDarkMode: (value) => {
    localStorage.setItem('darkMode', String(value));
    set({ darkMode: value });
  },
})); 