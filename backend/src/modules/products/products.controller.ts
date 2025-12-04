import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth';
import productsService from './products.service';

export class ProductsController {
  async getAllProducts(req: AuthRequest, res: Response) {
    const includeInactive = req.query.includeInactive === 'true';
    const products = await productsService.getAllProducts(includeInactive);
    res.json({ success: true, data: products });
  }

  async getProductById(req: AuthRequest, res: Response) {
    const product = await productsService.getProductById(req.params.id);
    res.json({ success: true, data: product });
  }

  async createProduct(req: AuthRequest, res: Response) {
    const product = await productsService.createProduct(req.body, req.user!.id);
    res.status(201).json({ success: true, data: product });
  }

  async updateProduct(req: AuthRequest, res: Response) {
    const product = await productsService.updateProduct(req.params.id, req.body, req.user!.id);
    res.json({ success: true, data: product });
  }

  async deleteProduct(req: AuthRequest, res: Response) {
    const result = await productsService.deleteProduct(req.params.id, req.user!.id);
    res.json({ success: true, data: result });
  }
}

