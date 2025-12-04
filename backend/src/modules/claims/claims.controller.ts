import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth';
import claimsService from './claims.service';
import path from 'path';
import fs from 'fs';
import env from '../../config/env';

export class ClaimsController {
  async getAllClaims(req: AuthRequest, res: Response) {
    const claims = await claimsService.getAllClaims(req.user!.role, req.user!.id);
    res.json({ success: true, data: claims });
  }

  async getClaimById(req: AuthRequest, res: Response) {
    const claim = await claimsService.getClaimById(req.params.id, req.user!.role, req.user!.id);
    res.json({ success: true, data: claim });
  }

  async createClaim(req: AuthRequest, res: Response) {
    // For clients, use their client ID from the user
    let clientId = req.body.clientId;
    
    if (req.user!.role === 'CLIENT') {
      // Find client by user email
      const prisma = (await import('../../config/database')).default;
      const client = await prisma.client.findUnique({
        where: { email: req.user!.email },
      });
      if (client) {
        clientId = client.id;
      } else {
        return res.status(400).json({ success: false, error: 'Client profile not found' });
      }
    }

    const claim = await claimsService.createClaim(
      { ...req.body, clientId },
      req.user!.id
    );
    res.status(201).json({ success: true, data: claim });
  }

  async updateClaim(req: AuthRequest, res: Response) {
    const claim = await claimsService.updateClaim(req.params.id, req.body, req.user!.id);
    res.json({ success: true, data: claim });
  }

  async assignClaim(req: AuthRequest, res: Response) {
    const claim = await claimsService.assignClaim(req.params.id, req.body.assigneeId, req.user!.id);
    res.json({ success: true, data: claim });
  }

  async updateStatus(req: AuthRequest, res: Response) {
    const claim = await claimsService.updateClaimStatus(req.params.id, req.body.status, req.user!.id);
    res.json({ success: true, data: claim });
  }

  async getClaimComments(req: AuthRequest, res: Response) {
    const comments = await claimsService.getClaimComments(req.params.id);
    res.json({ success: true, data: comments });
  }

  async addComment(req: AuthRequest, res: Response) {
    const comment = await claimsService.addComment(req.params.id, req.body.content, req.user!.id);
    res.status(201).json({ success: true, data: comment });
  }

  async uploadFile(req: AuthRequest, res: Response) {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file provided' });
    }

    const file = await claimsService.uploadFile(req.params.id, req.file, req.user!.id);
    res.status(201).json({ success: true, data: file });
  }

  async getClaimFiles(req: AuthRequest, res: Response) {
    const files = await claimsService.getClaimFiles(req.params.id);
    res.json({ success: true, data: files });
  }

  async downloadFile(req: AuthRequest, res: Response) {
    const prisma = (await import('../../config/database')).default;
    const file = await prisma.claimFile.findUnique({
      where: { id: req.params.fileId },
    });

    if (!file || file.claimId !== req.params.id) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }

    if (!fs.existsSync(file.path)) {
      return res.status(404).json({ success: false, error: 'File not found on disk' });
    }

    res.download(file.path, file.originalName);
  }

  async deleteClaimFile(req: AuthRequest, res: Response) {
    const result = await claimsService.deleteClaimFile(req.params.id, req.params.fileId, req.user!.id);
    res.json({ success: true, data: result });
  }
}

