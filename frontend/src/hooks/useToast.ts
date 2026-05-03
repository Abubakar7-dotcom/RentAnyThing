import { useContext } from 'react';
import { ToastContext, ToastContextType } from '../contexts/ToastContext';

/**
 * useToast hook
 * Provides access to toast context
 * Throws error if used outside of ToastProvider
 */
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);

  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }

  return context;
};
