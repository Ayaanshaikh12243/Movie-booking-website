// Manages toast notifications (temporary pop-up messages). Provides `addToast` to
// create a toast and `removeToast` to dismiss it. Toasts auto-remove after a duration.

import { createContext, useState, useCallback, useRef } from 'react';

// React context that exposes the toasts array, addToast, and removeToast.
export const ToastContext = createContext(null);

// Auto-incrementing ID counter for each toast.
let toastId = 0;

// Provides toast notification state and actions to all children components.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    timersRef.current[id] = setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}
