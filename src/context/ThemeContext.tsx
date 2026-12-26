import React, { createContext, useContext, useEffect, useLayoutEffect } from 'react';

type Theme = 'dark';

interface ThemeContextType {
  theme: Theme;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    root.classList.add('dark');
    root.classList.remove('light', 'theme-light');
    body?.classList.add('dark');
    body?.classList.remove('light', 'theme-light');
    root.dataset.theme = 'dark';
    root.style.colorScheme = 'dark';
    root.style.backgroundColor = '#09090B';
    root.style.color = '#FAFAFA';
    if (body) {
      body.style.backgroundColor = '#09090B';
      body.style.color = '#FAFAFA';
    }
    try {
      localStorage.removeItem('ellix_theme');
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: 'dark' }}>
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

export const useSafeTheme = (): Theme => 'dark';
