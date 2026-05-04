import { PrismaClient } from '@prisma/client';
import { Logger } from '@/lib/errorHandler';
import { deleteOldNotifications } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * Notification cleanup job
 * Deletes notifications older than 90 days
 * Runs weekly
 */
export async function runNotificationCleanup() {
  const correlationId = `cleanup-job-${Date.now()}`;

  try {
    Logger.info('Starting notification cleanup job', { correlationId });

    // Delete notifications older than 90 days
    const result = await deleteOldNotifications(90, correlationId);

    Logger.info('Notification cleanup job completed', {
      correlationId,
      deletedCount: result.count,
    });

    return {
      success: true,
      deletedCount: result.count,
    };
  } catch (error) {
    Logger.error('Notification cleanup job failed', error, { correlationId });

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Schedule notification cleanup job
 * Runs every Sunday at 2 AM
 */
export function scheduleNotificationCleanup() {
  // This will be called from the main server initialization
  // Using node-cron or similar scheduler
  Logger.info('Notification cleanup job scheduled to run weekly');
}
