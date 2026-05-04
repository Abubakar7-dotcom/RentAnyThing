import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { NotFoundError, ValidationError } from '@/lib/errors';
import { createAuditLog, AuditActionType, AuditEntityType } from '@/lib/auditLog';

const prisma = new PrismaClient();

const roleSchema = z.object({
  role: z.enum(['GUEST', 'USER', 'ADMIN']),
});

/**
 * PUT /api/admin/users/:id/role
 * Change user role. Admin only.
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

    const validationResult = roleSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid role value',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { role } = validationResult.data;

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, fullName: true, role: true, isDeleted: true },
    });

    if (!user || user.isDeleted) {
      throw new NotFoundError('User');
    }

    const oldRole = user.role;

    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, email: true, fullName: true, role: true },
    });

    await createAuditLog(
      null,
      AuditActionType.USER_ROLE_CHANGED,
      AuditEntityType.USER,
      id,
      { role: oldRole },
      { role },
      request
    );

    Logger.info('Admin: user role changed', { correlationId, userId: id, oldRole, newRole: role });

    return NextResponse.json(
      { success: true, data: updated, message: 'User role updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }
    Logger.error('Admin: failed to change user role', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update user role', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
