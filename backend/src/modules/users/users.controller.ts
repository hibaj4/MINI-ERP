import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth';
import usersService from './users.service';

export class UsersController {
  async getAllUsers(req: AuthRequest, res: Response) {
    const users = await usersService.getAllUsers(req.user!.role, req.user!.id);
    res.json({ success: true, data: users });
  }

  async getUserById(req: AuthRequest, res: Response) {
    const user = await usersService.getUserById(req.params.id, req.user!.role, req.user!.id);
    res.json({ success: true, data: user });
  }

  async createUser(req: AuthRequest, res: Response) {
    const user = await usersService.createUser(req.body, req.user!.id);
    res.status(201).json({ success: true, data: user });
  }

  async updateUser(req: AuthRequest, res: Response) {
    const user = await usersService.updateUser(req.params.id, req.body, req.user!.id);
    res.json({ success: true, data: user });
  }

  async deactivateUser(req: AuthRequest, res: Response) {
    const user = await usersService.deactivateUser(req.params.id, req.user!.id);
    res.json({ success: true, data: user });
  }

  async assignOperatorToSupervisor(req: AuthRequest, res: Response) {
    const assignment = await usersService.assignOperatorToSupervisor(
      req.params.supervisorId,
      req.params.operatorId,
      req.user!.id
    );
    res.status(201).json({ success: true, data: assignment });
  }

  async getSupervisorOperators(req: AuthRequest, res: Response) {
    const operators = await usersService.getSupervisorOperators(req.params.supervisorId);
    res.json({ success: true, data: operators });
  }
}

