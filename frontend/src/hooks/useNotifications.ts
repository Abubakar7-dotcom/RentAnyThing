import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Get user's notifications
 */
export function useNotifications(page = 1, limit = 20, unreadOnly = false) {
  return useQuery({
    queryKey: ['notifications', page, limit, unreadOnly],
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE_URL}/notifications?page=${page}&limit=${limit}&unreadOnly=${unreadOnly}`,
        { credentials: 'include' }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      return await response.json();
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
}

/**
 * Mark notification as read
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to mark as read');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

/**
 * Mark all notifications as read
 */
export function useMarkAllAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to mark all as read');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

/**
 * Delete notification
 */
export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to delete notification');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

/**
 * Format notification type for display
 */
export function formatNotificationType(type: string): string {
  const typeMap: Record<string, string> = {
    RENTAL_REQUEST: 'Rental Request',
    RENTAL_APPROVED: 'Rental Approved',
    RENTAL_REJECTED: 'Rental Rejected',
    RENTAL_CANCELLED: 'Rental Cancelled',
    RENTAL_COMPLETED: 'Rental Completed',
    PAYMENT_RECEIVED: 'Payment Received',
    DEPOSIT_REFUNDED: 'Deposit Refunded',
    DEPOSIT_FORFEITED: 'Deposit Forfeited',
    QUESTION_ASKED: 'Question Asked',
    QUESTION_ANSWERED: 'Question Answered',
    REVIEW_SUBMITTED: 'Review Submitted',
    RENTAL_STARTING_SOON: 'Rental Starting Soon',
  };

  return typeMap[type] || type;
}

/**
 * Get notification icon based on type
 */
export function getNotificationIcon(type: string): string {
  const iconMap: Record<string, string> = {
    RENTAL_REQUEST: '📋',
    RENTAL_APPROVED: '✅',
    RENTAL_REJECTED: '❌',
    RENTAL_CANCELLED: '🚫',
    RENTAL_COMPLETED: '🎉',
    PAYMENT_RECEIVED: '💰',
    DEPOSIT_REFUNDED: '💵',
    DEPOSIT_FORFEITED: '⚠️',
    QUESTION_ASKED: '❓',
    QUESTION_ANSWERED: '💬',
    REVIEW_SUBMITTED: '⭐',
    RENTAL_STARTING_SOON: '⏰',
  };

  return iconMap[type] || '📬';
}

/**
 * Get notification color based on type
 */
export function getNotificationColor(type: string): string {
  const colorMap: Record<string, string> = {
    RENTAL_REQUEST: 'bg-blue-50 border-blue-200',
    RENTAL_APPROVED: 'bg-green-50 border-green-200',
    RENTAL_REJECTED: 'bg-red-50 border-red-200',
    RENTAL_CANCELLED: 'bg-yellow-50 border-yellow-200',
    RENTAL_COMPLETED: 'bg-green-50 border-green-200',
    PAYMENT_RECEIVED: 'bg-green-50 border-green-200',
    DEPOSIT_REFUNDED: 'bg-green-50 border-green-200',
    DEPOSIT_FORFEITED: 'bg-red-50 border-red-200',
    QUESTION_ASKED: 'bg-blue-50 border-blue-200',
    QUESTION_ANSWERED: 'bg-blue-50 border-blue-200',
    REVIEW_SUBMITTED: 'bg-purple-50 border-purple-200',
    RENTAL_STARTING_SOON: 'bg-orange-50 border-orange-200',
  };

  return colorMap[type] || 'bg-gray-50 border-gray-200';
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const notificationDate = new Date(date);
  const diffMs = now.getTime() - notificationDate.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return notificationDate.toLocaleDateString();
}
