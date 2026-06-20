// Controls dark/light theme switching. Saves the user's preference to localStorage
// and sets a `data-theme` attribute on the document root for CSS styling.

import { createContext, useState, useEffect } from 'react';

// React context that exposes the current dark mode state and a toggle function.
export const ThemeContext = createContext(null);

// Provides theme state (dark/light) and a toggle function to all children.
export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      {children}
    </ThemeContext.Provider>
  );
}
