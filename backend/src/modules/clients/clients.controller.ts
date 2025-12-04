import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth';
import clientsService from './clients.service';

export class ClientsController {
  async getAllClients(req: AuthRequest, res: Response) {
    const clients = await clientsService.getAllClients(req.user!.role, req.user!.id);
    res.json({ success: true, data: clients });
  }

  async getClientById(req: AuthRequest, res: Response) {
    const client = await clientsService.getClientById(req.params.id, req.user!.role, req.user!.id);
    res.json({ success: true, data: client });
  }

  async createClient(req: AuthRequest, res: Response) {
    const client = await clientsService.createClient(req.body, req.user!.id);
    res.status(201).json({ success: true, data: client });
  }

  async updateClient(req: AuthRequest, res: Response) {
    const client = await clientsService.updateClient(req.params.id, req.body, req.user!.id);
    res.json({ success: true, data: client });
  }

  async getClientProducts(req: AuthRequest, res: Response) {
    const products = await clientsService.getClientProducts(req.params.id);
    res.json({ success: true, data: products });
  }

  async assignProduct(req: AuthRequest, res: Response) {
    const clientProduct = await clientsService.assignProductToClient(
      req.params.id,
      req.body.productId,
      req.body.notes,
      req.user!.id
    );
    res.status(201).json({ success: true, data: clientProduct });
  }

  async removeProduct(req: AuthRequest, res: Response) {
    const result = await clientsService.removeProductFromClient(
      req.params.id,
      req.params.productId,
      req.user!.id
    );
    res.json({ success: true, data: result });
  }

  async calculateIncome(req: AuthRequest, res: Response) {
    const income = await clientsService.calculateClientIncome(req.params.id);
    res.json({ success: true, data: income });
  }

  async getClientComments(req: AuthRequest, res: Response) {
    const comments = await clientsService.getClientComments(req.params.id);
    res.json({ success: true, data: comments });
  }

  async addComment(req: AuthRequest, res: Response) {
    const comment = await clientsService.addComment(req.params.id, req.body.content, req.user!.id);
    res.status(201).json({ success: true, data: comment });
  }

  async getClientActivity(req: AuthRequest, res: Response) {
    const activity = await clientsService.getClientActivity(req.params.id);
    res.json({ success: true, data: activity });
  }
}

