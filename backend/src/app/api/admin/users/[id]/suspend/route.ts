import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { NotFoundError } from '@/lib/errors';
import { createAuditLog, AuditActionType, AuditEntityType } from '@/lib/auditLog';

const prisma = new PrismaClient();

/**
 * PUT /api/admin/users/:id/suspend
 * Toggle user suspension. Admin only.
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

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, fullName: true, isSuspended: true, isDeleted: true },
    });

    if (!user || user.isDeleted) {
      throw new NotFoundError('User');
    }

    const newSuspendedState = !user.isSuspended;

    const updated = await prisma.user.update({
      where: { id },
      data: { isSuspended: newSuspendedState },
      select: { id: true, email: true, fullName: true, role: true, isSuspended: true },
    });

    await createAuditLog(
      null,
      newSuspendedState ? AuditActionType.USER_SUSPENDED : AuditActionType.USER_UNSUSPENDED,
      AuditEntityType.USER,
      id,
      { isSuspended: user.isSuspended },
      { isSuspended: newSuspendedState },
      request
    );

    Logger.info('Admin: user suspension toggled', {
      correlationId,
      userId: id,
      isSuspended: newSuspendedState,
    });

    return NextResponse.json(
      {
        success: true,
        data: updated,
        message: newSuspendedState ? 'User suspended successfully' : 'User unsuspended successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }
    Logger.error('Admin: failed to toggle user suspension', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update user suspension', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
