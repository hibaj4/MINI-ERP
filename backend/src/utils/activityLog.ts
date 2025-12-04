import prisma from '../config/database';
import { ActivityLog } from '@prisma/client';

export async function createActivityLog(
  entityType: string,
  entityId: string,
  action: string,
  description: string | null,
  userId: string | null = null
): Promise<ActivityLog> {
  return prisma.activityLog.create({
    data: {
      entityType,
      entityId,
      action,
      description,
      userId,
    },
  });
}

