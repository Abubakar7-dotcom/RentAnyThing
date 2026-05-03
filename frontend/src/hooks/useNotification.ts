import { useContext } from 'react';
import { NotificationContext } from '../contexts/NotificationContext';
import { NotificationContextType } from '../types/notification';

/**
 * useNotification hook
 * Provides access to notification context
 * Throws error if used outside of NotificationProvider
 */
export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);

  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }

  return context;
};
