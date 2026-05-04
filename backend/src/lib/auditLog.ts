import { PrismaClient } from '@prisma/client';
import { NextRequest } from 'next/server';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * Supported audit action types
 */
export const AuditActionType = {
  // Auth
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_SIGNUP: 'USER_SIGNUP',
  // User management
  USER_ROLE_CHANGED: 'USER_ROLE_CHANGED',
  USER_SUSPENDED: 'USER_SUSPENDED',
  USER_UNSUSPENDED: 'USER_UNSUSPENDED',
  USER_DELETED: 'USER_DELETED',
  // Listing
  LISTING_CREATED: 'LISTING_CREATED',
  LISTING_UPDATED: 'LISTING_UPDATED',
  LISTING_DELETED: 'LISTING_DELETED',
  LISTING_STATUS_CHANGED: 'LISTING_STATUS_CHANGED',
  // Rental
  RENTAL_CREATED: 'RENTAL_CREATED',
  RENTAL_APPROVED: 'RENTAL_APPROVED',
  RENTAL_REJECTED: 'RENTAL_REJECTED',
  RENTAL_CANCELLED: 'RENTAL_CANCELLED',
  RENTAL_COMPLETED: 'RENTAL_COMPLETED',
  RENTAL_STATUS_CHANGED: 'RENTAL_STATUS_CHANGED',
  // Review
  REVIEW_DELETED: 'REVIEW_DELETED',
} as const;

export type AuditActionTypeValue = (typeof AuditActionType)[keyof typeof AuditActionType];

/**
 * Supported entity types
 */
export const AuditEntityType = {
  USER: 'USER',
  LISTING: 'LISTING',
  RENTAL: 'RENTAL',
  REVIEW: 'REVIEW',
  PAYMENT: 'PAYMENT',
} as const;

export type AuditEntityTypeValue = (typeof AuditEntityType)[keyof typeof AuditEntityType];

/**
 * Extract IP address from request
 */
function getIpAddress(request?: NextRequest): string | null {
  if (!request) return null;
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || null;
}

/**
 * Extract user agent from request
 */
function getUserAgent(request?: NextRequest): string | null {
  if (!request) return null;
  return request.headers.get('user-agent') || null;
}

/**
 * Create an audit log entry
 *
 * @param userId - The user performing the action (null for system actions)
 * @param actionType - The type of action performed
 * @param entityType - The type of entity affected
 * @param entityId - The ID of the entity affected (optional)
 * @param oldValues - The previous state of the entity (optional)
 * @param newValues - The new state of the entity (optional)
 * @param request - The NextRequest object for IP/user-agent extraction (optional)
 */
export async function createAuditLog(
  userId: string | null,
  actionType: AuditActionTypeValue,
  entityType: AuditEntityTypeValue,
  entityId?: string | null,
  oldValues?: Record<string, unknown> | null,
  newValues?: Record<string, unknown> | null,
  request?: NextRequest
): Promise<void> {
  try {
    const localPrisma = new PrismaClient();
    try {
      await localPrisma.auditLog.create({
        data: {
          userId: userId || null,
          actionType,
          entityType,
          entityId: entityId || null,
          oldValues: oldValues ? (oldValues as object) : undefined,
          newValues: newValues ? (newValues as object) : undefined,
          ipAddress: getIpAddress(request),
          userAgent: getUserAgent(request),
        },
      });
    } finally {
      await localPrisma.$disconnect();
    }
  } catch (error) {
    // Audit log failures should not break the main flow
    Logger.warn('Failed to create audit log', { actionType, entityType, entityId, error });
  }
}
