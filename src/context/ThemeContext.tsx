import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ellix_theme');
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    }
    return 'dark';
  });

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const isDark = theme === 'dark';
    const bg = isDark ? '#070B14' : '#F1F5F9';
    const fg = isDark ? '#F8FAFC' : '#0F172A';

    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light', 'theme-light');
      body?.classList.add('dark');
      body?.classList.remove('light', 'theme-light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light', 'theme-light');
      body?.classList.remove('dark');
      body?.classList.add('light', 'theme-light');
    }
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    root.style.backgroundColor = bg;
    root.style.color = fg;
    if (body) {
      body.style.backgroundColor = bg;
      body.style.color = fg;
    }
    try {
      localStorage.setItem('ellix_theme', theme);
      window.dispatchEvent(new CustomEvent('ellix-theme-sync', { detail: theme }));
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const handleThemeSync = (e: Event) => {
      const nextTheme = (e as CustomEvent<Theme>).detail;
      if (nextTheme === 'light' || nextTheme === 'dark') {
        setThemeState(prev => (prev !== nextTheme ? nextTheme : prev));
      }
    };
    window.addEventListener('ellix-theme-sync', handleThemeSync);
    return () => window.removeEventListener('ellix-theme-sync', handleThemeSync);
  }, []);

  const toggleTheme = () => {
    setThemeState(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const useSafeTheme = (): Theme => {
  const context = useContext(ThemeContext);
  if (context) {
    return context.theme;
  }
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    if (root.classList.contains('light') || root.classList.contains('theme-light')) {
      return 'light';
    }
  }
  return 'dark';
};
