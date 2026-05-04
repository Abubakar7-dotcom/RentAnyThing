import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { NotFoundError, ConflictError } from '@/lib/errors';
import { createAuditLog, AuditActionType, AuditEntityType } from '@/lib/auditLog';

const prisma = new PrismaClient();

/**
 * DELETE /api/admin/users/:id
 * Soft-delete a user. Checks for active rentals first.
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

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, fullName: true, role: true, isDeleted: true },
    });

    if (!user || user.isDeleted) {
      throw new NotFoundError('User');
    }

    // Check for active rentals
    const activeRentals = await prisma.rental.count({
      where: {
        OR: [{ renterId: id }],
        status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] },
      },
    });

    if (activeRentals > 0) {
      throw new ConflictError(
        `Cannot delete user with ${activeRentals} active rental(s). Resolve them first.`
      );
    }

    await prisma.user.update({
      where: { id },
      data: { isDeleted: true },
    });

    await createAuditLog(
      null,
      AuditActionType.USER_DELETED,
      AuditEntityType.USER,
      id,
      { email: user.email, fullName: user.fullName, role: user.role },
      { isDeleted: true },
      request
    );

    Logger.info('Admin: user soft-deleted', { correlationId, userId: id });

    return NextResponse.json(
      { success: true, message: 'User deleted successfully' },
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
    Logger.error('Admin: failed to delete user', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete user', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
