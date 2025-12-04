import bcrypt from 'bcrypt';
import prisma from '../../config/database';
import { ValidationError, NotFoundError, ForbiddenError } from '../../utils/errors';
import { Role } from '@prisma/client';
import { createActivityLog } from '../../utils/activityLog';

export interface CreateUserDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface UpdateUserDTO {
  firstName?: string;
  lastName?: string;
  role?: Role;
  isActive?: boolean;
}

export class UsersService {
  async getAllUsers(requesterRole: Role, requesterId: string) {
    // Only admin can see all users
    if (requesterRole !== Role.ADMIN) {
      throw new ForbiddenError('Only admins can view all users');
    }

    return prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserById(id: string, requesterRole: Role, requesterId: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Only admin can view any user, others can only view themselves
    if (requesterRole !== Role.ADMIN && requesterId !== id) {
      throw new ForbiddenError('Insufficient permissions');
    }

    return user;
  }

  async createUser(dto: CreateUserDTO, createdById: string) {
    const existingUser = await prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await createActivityLog('User', user.id, 'created', `User ${user.email} created`, createdById);

    return user;
  }

  async updateUser(id: string, dto: UpdateUserDTO, updatedById: string) {
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    await createActivityLog('User', id, 'updated', `User ${updatedUser.email} updated`, updatedById);

    return updatedUser;
  }

  async deactivateUser(id: string, deactivatedById: string) {
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive: false },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    });

    await createActivityLog('User', id, 'deleted', `User ${updatedUser.email} deactivated`, deactivatedById);

    return updatedUser;
  }

  async assignOperatorToSupervisor(supervisorId: string, operatorId: string, assignedById: string) {
    // Verify supervisor exists and has SUPERVISOR role
    const supervisor = await prisma.user.findUnique({
      where: { id: supervisorId },
    });

    if (!supervisor || supervisor.role !== Role.SUPERVISOR) {
      throw new ValidationError('Supervisor not found or invalid role');
    }

    // Verify operator exists and has OPERATOR role
    const operator = await prisma.user.findUnique({
      where: { id: operatorId },
    });

    if (!operator || operator.role !== Role.OPERATOR) {
      throw new ValidationError('Operator not found or invalid role');
    }

    // Check if assignment already exists
    const existing = await prisma.supervisorOperator.findUnique({
      where: {
        supervisorId_operatorId: {
          supervisorId,
          operatorId,
        },
      },
    });

    if (existing) {
      throw new ValidationError('Operator is already assigned to this supervisor');
    }

    const assignment = await prisma.supervisorOperator.create({
      data: {
        supervisorId,
        operatorId,
      },
      include: {
        supervisor: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        operator: {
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
      'User',
      operatorId,
      'assigned',
      `Operator ${operator.email} assigned to supervisor ${supervisor.email}`,
      assignedById
    );

    return assignment;
  }

  async getSupervisorOperators(supervisorId: string) {
    return prisma.supervisorOperator.findMany({
      where: { supervisorId },
      include: {
        operator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true,
          },
        },
      },
    });
  }
}

export default new UsersService();

