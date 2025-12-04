import prisma from '../../config/database';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { createActivityLog } from '../../utils/activityLog';
import { Decimal } from '@prisma/client/runtime/library';

export interface CreateProductDTO {
  name: string;
  description?: string;
  price: number;
  category?: string;
  isActive?: boolean;
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  isActive?: boolean;
}

export class ProductsService {
  async getAllProducts(includeInactive = false) {
    const where: any = {};
    if (!includeInactive) {
      where.isActive = true;
    }

    return prisma.product.findMany({
      where,
      include: {
        _count: {
          select: {
            clients: true,
            leads: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            clients: true,
            leads: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    return product;
  }

  async createProduct(dto: CreateProductDTO, createdById: string) {
    const product = await prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description || null,
        price: new Decimal(dto.price),
        category: dto.category || null,
        isActive: dto.isActive !== undefined ? dto.isActive : true,
      },
    });

    await createActivityLog('Product', product.id, 'created', `Product ${product.name} created`, createdById);

    return product;
  }

  async updateProduct(id: string, dto: UpdateProductDTO, updatedById: string) {
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    const updateData: any = {
      ...(dto.name && { name: dto.name }),
      ...(dto.description !== undefined && { description: dto.description || null }),
      ...(dto.price && { price: new Decimal(dto.price) }),
      ...(dto.category !== undefined && { category: dto.category || null }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    };

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    await createActivityLog('Product', id, 'updated', `Product ${updatedProduct.name} updated`, updatedById);

    return updatedProduct;
  }

  async deleteProduct(id: string, deletedById: string) {
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    // Check if product is assigned to any clients
    const clientCount = await prisma.clientProduct.count({
      where: { productId: id },
    });

    if (clientCount > 0) {
      throw new ValidationError('Cannot delete product that is assigned to clients. Deactivate it instead.');
    }

    await prisma.product.delete({ where: { id } });

    await createActivityLog('Product', id, 'deleted', `Product ${product.name} deleted`, deletedById);

    return { message: 'Product deleted successfully' };
  }
}

export default new ProductsService();

