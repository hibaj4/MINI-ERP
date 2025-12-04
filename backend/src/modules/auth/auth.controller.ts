import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth';
import authService from './auth.service';
import prisma from '../../config/database';

export class AuthController {
  async login(req: AuthRequest, res: Response) {
    const result = await authService.login(req.body);
    res.json({ success: true, data: result });
  }

  async register(req: AuthRequest, res: Response) {
    const result = await authService.register(req.body);
    res.json({ success: true, data: result });
  }

  async getMe(req: AuthRequest, res: Response) {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    });

    res.json({ success: true, data: user });
  }
}

