import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { NotFoundError } from '@/lib/errors';
import { createAuditLog, AuditActionType, AuditEntityType } from '@/lib/auditLog';

const prisma = new PrismaClient();

const statusSchema = z.object({
  status: z.enum(['AVAILABLE', 'UNAVAILABLE', 'DELETED']),
});

/**
 * PUT /api/admin/listings/:id/status
 * Change listing status. Admin only.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const authError = requireAuth(request);
    if (authError) return authError;
    const adminError = requireAdmin(request);
    if (adminError) return adminError;

    const { id } = await params;
    const body = await request.json();

    const validationResult = statusSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid status value',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { status } = validationResult.data;

    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true, name: true, status: true },
    });

    if (!listing) {
      throw new NotFoundError('Listing');
    }

    const oldStatus = listing.status;

    const updated = await prisma.listing.update({
      where: { id },
      data: { status },
      select: { id: true, name: true, status: true },
    });

    await createAuditLog(
      null,
      AuditActionType.LISTING_STATUS_CHANGED,
      AuditEntityType.LISTING,
      id,
      { status: oldStatus },
      { status },
      request
    );

    Logger.info('Admin: listing status changed', {
      correlationId,
      listingId: id,
      oldStatus,
      newStatus: status,
    });

    return NextResponse.json(
      { success: true, data: updated, message: 'Listing status updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }
    Logger.error('Admin: failed to change listing status', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update listing status', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
