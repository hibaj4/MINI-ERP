import prisma from '../../config/database';
import { NotFoundError, ValidationError, ForbiddenError } from '../../utils/errors';
import { Role, ClaimStatus } from '@prisma/client';
import { createActivityLog } from '../../utils/activityLog';
import path from 'path';
import fs from 'fs';

export interface CreateClaimDTO {
  title: string;
  description: string;
  clientId: string;
}

export interface UpdateClaimDTO {
  title?: string;
  description?: string;
  status?: ClaimStatus;
}

export class ClaimsService {
  async getAllClaims(requesterRole: Role, requesterId: string) {
    let where: any = {};

    // Clients only see their own claims
    if (requesterRole === Role.CLIENT) {
      // Find user to get email
      const user = await prisma.user.findUnique({
        where: { id: requesterId },
        select: { email: true },
      });
      if (user) {
        // Find client by email
        const client = await prisma.client.findUnique({
          where: { email: user.email },
        });
        if (client) {
          where.clientId = client.id;
        } else {
          // If no client found, return empty array
          return [];
        }
      } else {
        return [];
      }
    }
    // Operators see claims assigned to them
    else if (requesterRole === Role.OPERATOR) {
      where.assignedToId = requesterId;
    }
    // Supervisors see claims assigned to them or their operators
    else if (requesterRole === Role.SUPERVISOR) {
      const supervisorOperators = await prisma.supervisorOperator.findMany({
        where: { supervisorId: requesterId },
        select: { operatorId: true },
      });
      const operatorIds = supervisorOperators.map((so) => so.operatorId);
      where.OR = [
        { assignedToId: requesterId },
        { assignedToId: { in: operatorIds } },
      ];
    }
    // Admin sees all claims

    return prisma.claim.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        client: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: {
            files: true,
            comments: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getClaimById(id: string, requesterRole: Role, requesterId: string) {
    const claim = await prisma.claim.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        client: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        files: {
          orderBy: { uploadedAt: 'desc' },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    // Check permissions
    if (requesterRole === Role.CLIENT) {
      // Clients can only see their own claims
      const user = await prisma.user.findUnique({
        where: { id: requesterId },
        select: { email: true },
      });
      if (user) {
        const client = await prisma.client.findUnique({
          where: { email: user.email },
        });
        if (!client || client.id !== claim.clientId) {
          throw new ForbiddenError('You can only view your own claims');
        }
      } else {
        throw new ForbiddenError('You can only view your own claims');
      }
    } else if (requesterRole === Role.OPERATOR && claim.assignedToId !== requesterId) {
      // Operators can see unassigned claims or claims assigned to them
      if (claim.assignedToId && claim.assignedToId !== requesterId) {
        throw new ForbiddenError('You can only view claims assigned to you');
      }
    } else if (requesterRole === Role.SUPERVISOR) {
      const supervisorOperators = await prisma.supervisorOperator.findMany({
        where: { supervisorId: requesterId },
        select: { operatorId: true },
      });
      const operatorIds = supervisorOperators.map((so) => so.operatorId);
      if (claim.assignedToId && claim.assignedToId !== requesterId && !operatorIds.includes(claim.assignedToId)) {
        throw new ForbiddenError('You can only view claims assigned to you or your operators');
      }
    }

    return claim;
  }

  async createClaim(dto: CreateClaimDTO, createdById: string) {
    const client = await prisma.client.findUnique({
      where: { id: dto.clientId },
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    const claim = await prisma.claim.create({
      data: {
        title: dto.title,
        description: dto.description,
        clientId: dto.clientId,
        createdById,
        status: ClaimStatus.SUBMITTED,
      },
      include: {
        client: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    await createActivityLog('Claim', claim.id, 'created', `Claim ${claim.title} created`, createdById);

    return claim;
  }

  async updateClaim(id: string, dto: UpdateClaimDTO, updatedById: string) {
    const claim = await prisma.claim.findUnique({ where: { id } });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    const updateData: any = {
      ...(dto.title && { title: dto.title }),
      ...(dto.description && { description: dto.description }),
      ...(dto.status && { status: dto.status }),
    };

    const updatedClaim = await prisma.claim.update({
      where: { id },
      data: updateData,
    });

    if (dto.status) {
      await createActivityLog('Claim', id, 'status_changed', `Claim status changed to ${dto.status}`, updatedById);
    } else {
      await createActivityLog('Claim', id, 'updated', `Claim ${updatedClaim.title} updated`, updatedById);
    }

    return updatedClaim;
  }

  async assignClaim(id: string, assigneeId: string, assignedById: string) {
    const claim = await prisma.claim.findUnique({ where: { id } });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    const assignee = await prisma.user.findUnique({
      where: { id: assigneeId },
    });

    if (!assignee || (assignee.role !== Role.OPERATOR && assignee.role !== Role.SUPERVISOR)) {
      throw new ValidationError('Invalid assignee. Must be an operator or supervisor.');
    }

    const updatedClaim = await prisma.claim.update({
      where: { id },
      data: {
        assignedToId: assigneeId,
        status: ClaimStatus.IN_REVIEW,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    await createActivityLog(
      'Claim',
      id,
      'assigned',
      `Claim assigned to ${assignee.email}`,
      assignedById
    );

    return updatedClaim;
  }

  async updateClaimStatus(id: string, status: ClaimStatus, updatedById: string) {
    const claim = await prisma.claim.findUnique({ where: { id } });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    const updatedClaim = await prisma.claim.update({
      where: { id },
      data: { status },
    });

    await createActivityLog('Claim', id, 'status_changed', `Claim status changed to ${status}`, updatedById);

    return updatedClaim;
  }

  async getClaimComments(id: string) {
    const claim = await prisma.claim.findUnique({ where: { id } });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    return prisma.claimComment.findMany({
      where: { claimId: id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addComment(id: string, content: string, userId: string) {
    const claim = await prisma.claim.findUnique({ where: { id } });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    const comment = await prisma.claimComment.create({
      data: {
        claimId: id,
        userId,
        content,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    await createActivityLog('Claim', id, 'commented', `Comment added to claim`, userId);

    return comment;
  }

  async uploadFile(id: string, file: Express.Multer.File, uploadedById: string) {
    const claim = await prisma.claim.findUnique({ where: { id } });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    const claimFile = await prisma.claimFile.create({
      data: {
        claimId: id,
        fileName: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: file.path,
      },
    });

    await createActivityLog('Claim', id, 'updated', `File ${file.originalname} uploaded`, uploadedById);

    return claimFile;
  }

  async getClaimFiles(id: string) {
    const claim = await prisma.claim.findUnique({ where: { id } });

    if (!claim) {
      throw new NotFoundError('Claim not found');
    }

    return prisma.claimFile.findMany({
      where: { claimId: id },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async deleteClaimFile(id: string, fileId: string, deletedById: string) {
    const claimFile = await prisma.claimFile.findUnique({
      where: { id: fileId },
    });

    if (!claimFile || claimFile.claimId !== id) {
      throw new NotFoundError('File not found');
    }

    // Delete physical file
    if (fs.existsSync(claimFile.path)) {
      fs.unlinkSync(claimFile.path);
    }

    await prisma.claimFile.delete({
      where: { id: fileId },
    });

    await createActivityLog('Claim', id, 'updated', `File ${claimFile.originalName} deleted`, deletedById);

    return { message: 'File deleted successfully' };
  }
}

export default new ClaimsService();

