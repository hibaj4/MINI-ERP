import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth';
import leadsService from './leads.service';

export class LeadsController {
  async getAllLeads(req: AuthRequest, res: Response) {
    const leads = await leadsService.getAllLeads(req.user!.role, req.user!.id);
    res.json({ success: true, data: leads });
  }

  async getLeadById(req: AuthRequest, res: Response) {
    const lead = await leadsService.getLeadById(req.params.id, req.user!.role, req.user!.id);
    res.json({ success: true, data: lead });
  }

  async createLead(req: AuthRequest, res: Response) {
    const lead = await leadsService.createLead(req.body, req.user!.id);
    res.status(201).json({ success: true, data: lead });
  }

  async updateLead(req: AuthRequest, res: Response) {
    const lead = await leadsService.updateLead(req.params.id, req.body, req.user!.id);
    res.json({ success: true, data: lead });
  }

  async deleteLead(req: AuthRequest, res: Response) {
    const result = await leadsService.deleteLead(req.params.id, req.user!.id);
    res.json({ success: true, data: result });
  }

  async assignLead(req: AuthRequest, res: Response) {
    const lead = await leadsService.assignLead(req.params.id, req.body.operatorId, req.user!.id);
    res.json({ success: true, data: lead });
  }

  async convertLead(req: AuthRequest, res: Response) {
    const client = await leadsService.convertLeadToClient(req.params.id, req.body, req.user!.id);
    res.status(201).json({ success: true, data: client });
  }

  async getLeadComments(req: AuthRequest, res: Response) {
    const comments = await leadsService.getLeadComments(req.params.id);
    res.json({ success: true, data: comments });
  }

  async addComment(req: AuthRequest, res: Response) {
    const comment = await leadsService.addComment(req.params.id, req.body.content, req.user!.id);
    res.status(201).json({ success: true, data: comment });
  }
}

