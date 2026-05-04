import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { NotFoundError, ConflictError } from '@/lib/errors';
import { createAuditLog, AuditActionType, AuditEntityType } from '@/lib/auditLog';

const prisma = new PrismaClient();

/**
 * DELETE /api/admin/listings/:id
 * Delete a listing. Checks for active rentals first.
 * Admin only.
 */
export async function DELETE(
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

    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true, name: true, status: true, ownerId: true },
    });

    if (!listing || listing.status === 'DELETED') {
      throw new NotFoundError('Listing');
    }

    // Check for active rentals
    const activeRentals = await prisma.rental.count({
      where: {
        listingId: id,
        status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] },
      },
    });

    if (activeRentals > 0) {
      throw new ConflictError(
        `Cannot delete listing with ${activeRentals} active rental(s). Resolve them first.`
      );
    }

    await prisma.listing.update({
      where: { id },
      data: { status: 'DELETED' },
    });

    await createAuditLog(
      null,
      AuditActionType.LISTING_DELETED,
      AuditEntityType.LISTING,
      id,
      { name: listing.name, status: listing.status },
      { status: 'DELETED' },
      request
    );

    Logger.info('Admin: listing deleted', { correlationId, listingId: id });

    return NextResponse.json(
      { success: true, message: 'Listing deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }
    if (error instanceof ConflictError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 409 }
      );
    }
    Logger.error('Admin: failed to delete listing', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete listing', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
