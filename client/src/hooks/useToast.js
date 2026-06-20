// Convenience hook to access toast context. Throws if used outside ToastProvider.

import { useContext } from 'react';
import { ToastContext } from '../context/ToastContext';

// Returns the toast context value (toasts, addToast, removeToast).
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
