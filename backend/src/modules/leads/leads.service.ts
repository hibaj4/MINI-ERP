import prisma from '../../config/database';
import { NotFoundError, ValidationError, ForbiddenError } from '../../utils/errors';
import { Role, LeadStatus } from '@prisma/client';
import { createActivityLog } from '../../utils/activityLog';

export interface CreateLeadDTO {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  company?: string;
  status?: LeadStatus;
  notes?: string;
  productIds?: string[];
}

export interface UpdateLeadDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  company?: string;
  status?: LeadStatus;
  notes?: string;
  productIds?: string[];
}

export class LeadsService {
  async getAllLeads(requesterRole: Role, requesterId: string) {
    let where: any = {};

    // Operators only see their assigned leads
    if (requesterRole === Role.OPERATOR) {
      where.assignedToId = requesterId;
    }
    // Supervisors see leads assigned to their operators
    else if (requesterRole === Role.SUPERVISOR) {
      const supervisorOperators = await prisma.supervisorOperator.findMany({
        where: { supervisorId: requesterId },
        select: { operatorId: true },
      });
      const operatorIds = supervisorOperators.map((so) => so.operatorId);
      where.assignedToId = { in: operatorIds };
    }
    // Admin sees all leads

    return prisma.lead.findMany({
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
        products: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLeadById(id: string, requesterRole: Role, requesterId: string) {
    const lead = await prisma.lead.findUnique({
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
        products: {
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            category: true,
          },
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

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    // Check permissions
    if (requesterRole === Role.OPERATOR && lead.assignedToId !== requesterId) {
      throw new ForbiddenError('You can only view leads assigned to you');
    }

    if (requesterRole === Role.SUPERVISOR) {
      const supervisorOperators = await prisma.supervisorOperator.findMany({
        where: { supervisorId: requesterId },
        select: { operatorId: true },
      });
      const operatorIds = supervisorOperators.map((so) => so.operatorId);
      if (lead.assignedToId && !operatorIds.includes(lead.assignedToId)) {
        throw new ForbiddenError('You can only view leads assigned to your operators');
      }
    }

    return lead;
  }

  async createLead(dto: CreateLeadDTO, createdById: string) {
    const lead = await prisma.lead.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email || null,
        phone: dto.phone || null,
        company: dto.company || null,
        status: dto.status || LeadStatus.NEW,
        notes: dto.notes || null,
        createdById,
        products: dto.productIds
          ? {
              connect: dto.productIds.map((id) => ({ id })),
            }
          : undefined,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: true,
      },
    });

    await createActivityLog('Lead', lead.id, 'created', `Lead ${lead.firstName} ${lead.lastName} created`, createdById);

    return lead;
  }

  async updateLead(id: string, dto: UpdateLeadDTO, updatedById: string) {
    const lead = await prisma.lead.findUnique({ where: { id } });

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    const updateData: any = {
      ...(dto.firstName && { firstName: dto.firstName }),
      ...(dto.lastName && { lastName: dto.lastName }),
      ...(dto.email !== undefined && { email: dto.email || null }),
      ...(dto.phone !== undefined && { phone: dto.phone || null }),
      ...(dto.company !== undefined && { company: dto.company || null }),
      ...(dto.status && { status: dto.status }),
      ...(dto.notes !== undefined && { notes: dto.notes || null }),
    };

    if (dto.productIds !== undefined) {
      updateData.products = {
        set: dto.productIds.map((productId) => ({ id: productId })),
      };
    }

    const updatedLead = await prisma.lead.update({
      where: { id },
      data: updateData,
      include: {
        products: true,
      },
    });

    await createActivityLog('Lead', id, 'updated', `Lead ${updatedLead.firstName} ${updatedLead.lastName} updated`, updatedById);

    return updatedLead;
  }

  async deleteLead(id: string, deletedById: string) {
    const lead = await prisma.lead.findUnique({ where: { id } });

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    await prisma.lead.delete({ where: { id } });

    await createActivityLog('Lead', id, 'deleted', `Lead ${lead.firstName} ${lead.lastName} deleted`, deletedById);

    return { message: 'Lead deleted successfully' };
  }

  async assignLead(id: string, operatorId: string, assignedById: string) {
    const lead = await prisma.lead.findUnique({ where: { id } });

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    const operator = await prisma.user.findUnique({
      where: { id: operatorId },
    });

    if (!operator || operator.role !== Role.OPERATOR) {
      throw new ValidationError('Invalid operator');
    }

    const updatedLead = await prisma.lead.update({
      where: { id },
      data: { assignedToId: operatorId },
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
      'Lead',
      id,
      'assigned',
      `Lead assigned to operator ${operator.email}`,
      assignedById
    );

    return updatedLead;
  }

  async convertLeadToClient(id: string, additionalData: any, convertedById: string) {
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: { products: true },
    });

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    if (lead.status === LeadStatus.CONVERTED) {
      throw new ValidationError('Lead is already converted');
    }

    if (!lead.email) {
      throw new ValidationError('Lead must have an email to be converted to client');
    }

    // Check if client with this email already exists
    const existingClient = await prisma.client.findUnique({
      where: { email: lead.email },
    });

    if (existingClient) {
      throw new ValidationError('Client with this email already exists');
    }

    // Create client from lead
    const client = await prisma.client.create({
      data: {
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        address: additionalData.address || null,
        city: additionalData.city || null,
        state: additionalData.state || null,
        zipCode: additionalData.zipCode || null,
        country: additionalData.country || null,
        notes: lead.notes,
        createdById: convertedById,
        assignedToId: lead.assignedToId,
        leadId: lead.id,
        products: lead.products.length > 0
          ? {
              create: lead.products.map((product) => ({
                productId: product.id,
              })),
            }
          : undefined,
      },
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
    });

    // Update lead status
    await prisma.lead.update({
      where: { id },
      data: { status: LeadStatus.CONVERTED },
    });

    await createActivityLog(
      'Lead',
      id,
      'status_changed',
      `Lead converted to client ${client.email}`,
      convertedById
    );

    await createActivityLog('Client', client.id, 'created', `Client created from lead`, convertedById);

    return client;
  }

  async getLeadComments(id: string) {
    const lead = await prisma.lead.findUnique({ where: { id } });

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    return prisma.leadComment.findMany({
      where: { leadId: id },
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
    const lead = await prisma.lead.findUnique({ where: { id } });

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    const comment = await prisma.leadComment.create({
      data: {
        leadId: id,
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

    await createActivityLog('Lead', id, 'commented', `Comment added to lead`, userId);

    return comment;
  }
}

export default new LeadsService();

