import React, { createContext, useCallback, useState } from 'react';
import { Notification, NotificationContextType, NotificationType } from '../types/notification';

/**
 * Create NotificationContext
 */
export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

/**
 * NotificationProvider component
 * Manages notifications state and provides notification functions
 */
export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  /**
   * Add notification
   */
  const addNotification = useCallback(
    (type: NotificationType, title: string, message: string, expiresIn?: number): string => {
      const id = `notification-${Date.now()}-${Math.random()}`;
      const notification: Notification = {
        id,
        type,
        title,
        message,
        isRead: false,
        createdAt: new Date(),
        expiresAt: expiresIn ? new Date(Date.now() + expiresIn) : undefined,
      };

      setNotifications((prev) => [notification, ...prev]);

      // Auto-remove notification after expiration time
      if (expiresIn) {
        setTimeout(() => {
          removeNotification(id);
        }, expiresIn);
      }

      return id;
    },
    []
  );

  /**
   * Mark notification as read
   */
  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif))
    );
  }, []);

  /**
   * Remove notification
   */
  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  }, []);

  /**
   * Clear all notifications
   */
  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  /**
   * Clear only read notifications
   */
  const clearReadNotifications = useCallback(() => {
    setNotifications((prev) => prev.filter((notif) => !notif.isRead));
  }, []);

  /**
   * Calculate unread count
   */
  const unreadCount = notifications.filter((notif) => !notif.isRead).length;

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    removeNotification,
    clearNotifications,
    clearReadNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
};
