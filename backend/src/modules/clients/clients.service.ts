import prisma from '../../config/database';
import { NotFoundError, ValidationError, ForbiddenError } from '../../utils/errors';
import { Role } from '@prisma/client';
import { createActivityLog } from '../../utils/activityLog';
import { Decimal } from '@prisma/client/runtime/library';

export interface CreateClientDTO {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  notes?: string;
  operatorId?: string;
}

export interface UpdateClientDTO {
  firstName?: string;
  lastName?: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  notes?: string;
  operatorId?: string;
}

export class ClientsService {
  async getAllClients(requesterRole: Role, requesterId: string) {
    let where: any = {};

    // Operators only see their assigned clients
    if (requesterRole === Role.OPERATOR) {
      where.assignedToId = requesterId;
    }
    // Supervisors see clients assigned to their operators
    else if (requesterRole === Role.SUPERVISOR) {
      const supervisorOperators = await prisma.supervisorOperator.findMany({
        where: { supervisorId: requesterId },
        select: { operatorId: true },
      });
      const operatorIds = supervisorOperators.map((so) => so.operatorId);
      where.assignedToId = { in: operatorIds };
    }
    // Clients only see themselves
    else if (requesterRole === Role.CLIENT) {
      // Find client by user email
      const user = await prisma.user.findUnique({
        where: { id: requesterId },
        select: { email: true },
      });
      if (user) {
        const client = await prisma.client.findUnique({
          where: { email: user.email },
        });
        if (client) {
          where.id = client.id;
        } else {
          // If no client found, return empty array
          return [];
        }
      } else {
        return [];
      }
    }
    // Admin sees all clients

    return prisma.client.findMany({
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
        _count: {
          select: {
            products: true,
            claims: true,
            comments: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getClientById(id: string, requesterRole: Role, requesterId: string) {
    const client = await prisma.client.findUnique({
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
          include: {
            product: {
              select: {
                id: true,
                name: true,
                description: true,
                price: true,
                category: true,
              },
            },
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
        claims: {
          select: {
            id: true,
            title: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    // Check permissions
    if (requesterRole === Role.CLIENT) {
      // Clients can only see themselves (via their user account)
      const user = await prisma.user.findUnique({
        where: { id: requesterId },
        select: { email: true },
      });
      if (!user || user.email !== client.email) {
        throw new ForbiddenError('You can only view your own profile');
      }
    } else if (requesterRole === Role.OPERATOR && client.assignedToId !== requesterId) {
      throw new ForbiddenError('You can only view clients assigned to you');
    } else if (requesterRole === Role.SUPERVISOR) {
      const supervisorOperators = await prisma.supervisorOperator.findMany({
        where: { supervisorId: requesterId },
        select: { operatorId: true },
      });
      const operatorIds = supervisorOperators.map((so) => so.operatorId);
      if (client.assignedToId && !operatorIds.includes(client.assignedToId)) {
        throw new ForbiddenError('You can only view clients assigned to your operators');
      }
    }

    return client;
  }

  async createClient(dto: CreateClientDTO, createdById: string) {
    // Check if client with this email already exists
    const existingClient = await prisma.client.findUnique({
      where: { email: dto.email },
    });

    if (existingClient) {
      throw new ValidationError('Client with this email already exists');
    }

    const client = await prisma.client.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phone: dto.phone || null,
        company: dto.company || null,
        address: dto.address || null,
        city: dto.city || null,
        state: dto.state || null,
        zipCode: dto.zipCode || null,
        country: dto.country || null,
        notes: dto.notes || null,
        createdById,
        assignedToId: dto.operatorId || null,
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

    await createActivityLog('Client', client.id, 'created', `Client ${client.email} created`, createdById);

    return client;
  }

  async updateClient(id: string, dto: UpdateClientDTO, updatedById: string) {
    const client = await prisma.client.findUnique({ where: { id } });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    const updateData: any = {
      ...(dto.firstName && { firstName: dto.firstName }),
      ...(dto.lastName && { lastName: dto.lastName }),
      ...(dto.phone !== undefined && { phone: dto.phone || null }),
      ...(dto.company !== undefined && { company: dto.company || null }),
      ...(dto.address !== undefined && { address: dto.address || null }),
      ...(dto.city !== undefined && { city: dto.city || null }),
      ...(dto.state !== undefined && { state: dto.state || null }),
      ...(dto.zipCode !== undefined && { zipCode: dto.zipCode || null }),
      ...(dto.country !== undefined && { country: dto.country || null }),
      ...(dto.notes !== undefined && { notes: dto.notes || null }),
      ...(dto.operatorId !== undefined && { assignedToId: dto.operatorId || null }),
    };

    const updatedClient = await prisma.client.update({
      where: { id },
      data: updateData,
    });

    await createActivityLog('Client', id, 'updated', `Client ${updatedClient.email} updated`, updatedById);

    return updatedClient;
  }

  async getClientProducts(id: string) {
    const client = await prisma.client.findUnique({ where: { id } });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    return prisma.clientProduct.findMany({
      where: { clientId: id },
      include: {
        product: true,
      },
      orderBy: { assignedAt: 'desc' },
    });
  }

  async assignProductToClient(id: string, productId: string, notes: string | undefined, assignedById: string) {
    const client = await prisma.client.findUnique({ where: { id } });
    if (!client) {
      throw new NotFoundError('Client not found');
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    // Check if already assigned
    const existing = await prisma.clientProduct.findUnique({
      where: {
        clientId_productId: {
          clientId: id,
          productId,
        },
      },
    });

    if (existing) {
      throw new ValidationError('Product is already assigned to this client');
    }

    const clientProduct = await prisma.clientProduct.create({
      data: {
        clientId: id,
        productId,
        notes: notes || null,
      },
      include: {
        product: true,
      },
    });

    await createActivityLog(
      'Client',
      id,
      'updated',
      `Product ${product.name} assigned to client`,
      assignedById
    );

    return clientProduct;
  }

  async removeProductFromClient(id: string, productId: string, removedById: string) {
    const clientProduct = await prisma.clientProduct.findUnique({
      where: {
        clientId_productId: {
          clientId: id,
          productId,
        },
      },
    });

    if (!clientProduct) {
      throw new NotFoundError('Product assignment not found');
    }

    await prisma.clientProduct.delete({
      where: {
        clientId_productId: {
          clientId: id,
          productId,
        },
      },
    });

    await createActivityLog('Client', id, 'updated', `Product removed from client`, removedById);

    return { message: 'Product removed from client successfully' };
  }

  async calculateClientIncome(id: string) {
    const client = await prisma.client.findUnique({ where: { id } });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    const clientProducts = await prisma.clientProduct.findMany({
      where: { clientId: id },
      include: {
        product: {
          select: {
            price: true,
          },
        },
      },
    });

    const totalIncome = clientProducts.reduce((sum, cp) => {
      return sum + Number(cp.product.price);
    }, 0);

    return {
      totalIncome: new Decimal(totalIncome),
      productCount: clientProducts.length,
      products: clientProducts.map((cp) => ({
        productId: cp.productId,
        price: cp.product.price,
      })),
    };
  }

  async getClientComments(id: string) {
    const client = await prisma.client.findUnique({ where: { id } });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    return prisma.clientComment.findMany({
      where: { clientId: id },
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
    const client = await prisma.client.findUnique({ where: { id } });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    const comment = await prisma.clientComment.create({
      data: {
        clientId: id,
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

    await createActivityLog('Client', id, 'commented', `Comment added to client`, userId);

    return comment;
  }

  async getClientActivity(id: string) {
    const client = await prisma.client.findUnique({ where: { id } });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    return prisma.activityLog.findMany({
      where: {
        entityType: 'Client',
        entityId: id,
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
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}

export default new ClientsService();

