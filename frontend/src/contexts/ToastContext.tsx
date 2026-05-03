import React, { createContext, useCallback, useState } from 'react';
import { ToastContainer, ToastVariant } from '../components/Toast';

/**
 * Toast item structure
 */
export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
  duration?: number;
}

/**
 * Toast context type
 */
export interface ToastContextType {
  toasts: ToastItem[];
  addToast: (
    variant: ToastVariant,
    title: string,
    message?: string,
    duration?: number
  ) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

/**
 * Create ToastContext
 */
export const ToastContext = createContext<ToastContextType | undefined>(undefined);

/**
 * ToastProvider component
 * Manages toast notifications
 */
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (
      variant: ToastVariant,
      title: string,
      message?: string,
      duration: number = 5000
    ): string => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      const toast: ToastItem = {
        id,
        variant,
        title,
        message,
        duration,
      };

      setToasts((prev) => [...prev, toast]);

      // Auto-remove after duration
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  const value: ToastContextType = {
    toasts,
    addToast,
    removeToast,
    clearToasts,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
};
