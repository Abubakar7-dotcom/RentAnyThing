import { PrismaClient } from '@prisma/client';
import { Logger } from './errorHandler';

const prisma = new PrismaClient();

/**
 * Notification types
 */
export enum NotificationType {
  RENTAL_REQUEST = 'RENTAL_REQUEST',
  RENTAL_APPROVED = 'RENTAL_APPROVED',
  RENTAL_REJECTED = 'RENTAL_REJECTED',
  RENTAL_CANCELLED = 'RENTAL_CANCELLED',
  RENTAL_COMPLETED = 'RENTAL_COMPLETED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  DEPOSIT_REFUNDED = 'DEPOSIT_REFUNDED',
  DEPOSIT_FORFEITED = 'DEPOSIT_FORFEITED',
  QUESTION_ASKED = 'QUESTION_ASKED',
  QUESTION_ANSWERED = 'QUESTION_ANSWERED',
  REVIEW_SUBMITTED = 'REVIEW_SUBMITTED',
  RENTAL_STARTING_SOON = 'RENTAL_STARTING_SOON',
}

/**
 * Notification creation interface
 */
export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
}

/**
 * Notification response interface
 */
export interface NotificationResponse {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  isRead: boolean;
  createdAt: Date;
}

/**
 * Create a notification
 */
export async function createNotification(
  input: CreateNotificationInput,
  correlationId: string
): Promise<NotificationResponse> {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        relatedEntityType: input.relatedEntityType,
        relatedEntityId: input.relatedEntityId,
      },
    });

    Logger.info('Notification created', {
      correlationId,
      notificationId: notification.id,
      userId: input.userId,
      type: input.type,
    });

    return notification;
  } catch (error) {
    Logger.error('Failed to create notification', error, { correlationId, ...input });
    throw error;
  }
}

/**
 * Get user notifications with pagination
 */
export async function getUserNotifications(
  userId: string,
  limit = 20,
  offset = 0,
  unreadOnly = false
) {
  try {
    const where = unreadOnly ? { userId, isRead: false } : { userId };

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      notifications,
      total,
      limit,
      offset,
    };
  } catch (error) {
    Logger.error('Failed to get user notifications', error, { userId });
    throw error;
  }
}

/**
 * Get unread notification count
 */
export async function getUnreadCount(userId: string): Promise<number> {
  try {
    const count = await prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return count;
  } catch (error) {
    Logger.error('Failed to get unread count', error, { userId });
    throw error;
  }
}

/**
 * Mark notification as read
 */
export async function markAsRead(notificationId: string, correlationId: string) {
  try {
    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    Logger.info('Notification marked as read', {
      correlationId,
      notificationId,
    });

    return notification;
  } catch (error) {
    Logger.error('Failed to mark notification as read', error, { correlationId, notificationId });
    throw error;
  }
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllAsRead(userId: string, correlationId: string) {
  try {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    Logger.info('All notifications marked as read', {
      correlationId,
      userId,
      count: result.count,
    });

    return result;
  } catch (error) {
    Logger.error('Failed to mark all notifications as read', error, { correlationId, userId });
    throw error;
  }
}

/**
 * Delete notification
 */
export async function deleteNotification(notificationId: string, correlationId: string) {
  try {
    const notification = await prisma.notification.delete({
      where: { id: notificationId },
    });

    Logger.info('Notification deleted', {
      correlationId,
      notificationId,
    });

    return notification;
  } catch (error) {
    Logger.error('Failed to delete notification', error, { correlationId, notificationId });
    throw error;
  }
}

/**
 * Delete all notifications for a user
 */
export async function deleteAllNotifications(userId: string, correlationId: string) {
  try {
    const result = await prisma.notification.deleteMany({
      where: { userId },
    });

    Logger.info('All notifications deleted', {
      correlationId,
      userId,
      count: result.count,
    });

    return result;
  } catch (error) {
    Logger.error('Failed to delete all notifications', error, { correlationId, userId });
    throw error;
  }
}

/**
 * Delete old notifications (90+ days old)
 */
export async function deleteOldNotifications(daysOld = 90, correlationId = 'cleanup-job') {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.notification.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    Logger.info('Old notifications deleted', {
      correlationId,
      daysOld,
      count: result.count,
      cutoffDate,
    });

    return result;
  } catch (error) {
    Logger.error('Failed to delete old notifications', error, { correlationId });
    throw error;
  }
}

/**
 * Format notification for display
 */
export function formatNotification(notification: any) {
  return {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    isRead: notification.isRead,
    createdAt: notification.createdAt,
    relatedEntityType: notification.relatedEntityType,
    relatedEntityId: notification.relatedEntityId,
  };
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
 * Create notification for rental request
 */
export async function notifyRentalRequest(
  ownerId: string,
  rentalId: string,
  listingName: string,
  renterName: string,
  correlationId: string
) {
  return createNotification(
    {
      userId: ownerId,
      type: NotificationType.RENTAL_REQUEST,
      title: 'New Rental Request',
      message: `${renterName} requested to rent "${listingName}"`,
      relatedEntityType: 'RENTAL',
      relatedEntityId: rentalId,
    },
    correlationId
  );
}

/**
 * Create notification for rental approval
 */
export async function notifyRentalApproved(
  renterId: string,
  rentalId: string,
  listingName: string,
  correlationId: string
) {
  return createNotification(
    {
      userId: renterId,
      type: NotificationType.RENTAL_APPROVED,
      title: 'Rental Approved',
      message: `Your rental request for "${listingName}" has been approved`,
      relatedEntityType: 'RENTAL',
      relatedEntityId: rentalId,
    },
    correlationId
  );
}

/**
 * Create notification for rental rejection
 */
export async function notifyRentalRejected(
  renterId: string,
  rentalId: string,
  listingName: string,
  correlationId: string
) {
  return createNotification(
    {
      userId: renterId,
      type: NotificationType.RENTAL_REJECTED,
      title: 'Rental Rejected',
      message: `Your rental request for "${listingName}" has been rejected`,
      relatedEntityType: 'RENTAL',
      relatedEntityId: rentalId,
    },
    correlationId
  );
}

/**
 * Create notification for rental cancellation
 */
export async function notifyRentalCancelled(
  userId: string,
  rentalId: string,
  listingName: string,
  correlationId: string
) {
  return createNotification(
    {
      userId,
      type: NotificationType.RENTAL_CANCELLED,
      title: 'Rental Cancelled',
      message: `The rental for "${listingName}" has been cancelled`,
      relatedEntityType: 'RENTAL',
      relatedEntityId: rentalId,
    },
    correlationId
  );
}

/**
 * Create notification for rental completion
 */
export async function notifyRentalCompleted(
  renterId: string,
  rentalId: string,
  listingName: string,
  correlationId: string
) {
  return createNotification(
    {
      userId: renterId,
      type: NotificationType.RENTAL_COMPLETED,
      title: 'Rental Completed',
      message: `Your rental for "${listingName}" has been completed. Deposit has been refunded.`,
      relatedEntityType: 'RENTAL',
      relatedEntityId: rentalId,
    },
    correlationId
  );
}

/**
 * Create notification for payment received
 */
export async function notifyPaymentReceived(
  ownerId: string,
  rentalId: string,
  listingName: string,
  amount: number,
  correlationId: string
) {
  return createNotification(
    {
      userId: ownerId,
      type: NotificationType.PAYMENT_RECEIVED,
      title: 'Payment Received',
      message: `Payment of $${amount.toFixed(2)} received for "${listingName}"`,
      relatedEntityType: 'RENTAL',
      relatedEntityId: rentalId,
    },
    correlationId
  );
}
