// Convenience hook to access theme context. Throws if used outside ThemeProvider.

import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

// Returns the theme context value (dark, toggle).
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
