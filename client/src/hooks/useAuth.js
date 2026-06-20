// Convenience hook to access authentication context. Throws if used outside AuthProvider.

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// Returns the auth context value (user, token, loading, isAuthenticated, login, logout).
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
