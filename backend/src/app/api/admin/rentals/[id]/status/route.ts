import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { NotFoundError } from '@/lib/errors';
import { createAuditLog, AuditActionType, AuditEntityType } from '@/lib/auditLog';

const prisma = new PrismaClient();

const statusSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'ACTIVE', 'COMPLETED', 'CANCELLED']),
});

/**
 * PUT /api/admin/rentals/:id/status
 * Manually update rental status. Admin only.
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

    const rental = await prisma.rental.findUnique({
      where: { id },
      select: { id: true, status: true, listingId: true, renterId: true },
    });

    if (!rental) {
      throw new NotFoundError('Rental');
    }

    const oldStatus = rental.status;

    const updated = await prisma.rental.update({
      where: { id },
      data: { status },
      include: {
        listing: { select: { id: true, name: true } },
        renter: { select: { id: true, fullName: true, email: true } },
      },
    });

    await createAuditLog(
      null,
      AuditActionType.RENTAL_STATUS_CHANGED,
      AuditEntityType.RENTAL,
      id,
      { status: oldStatus },
      { status },
      request
    );

    Logger.info('Admin: rental status changed', {
      correlationId,
      rentalId: id,
      oldStatus,
      newStatus: status,
    });

    return NextResponse.json(
      { success: true, data: updated, message: 'Rental status updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }
    Logger.error('Admin: failed to change rental status', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update rental status', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
