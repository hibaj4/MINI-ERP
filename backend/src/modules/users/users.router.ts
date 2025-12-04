import { Router } from 'express';
import { UsersController } from './users.controller';
import { authenticate, isAdmin, allowRoles } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import {
  createUserSchema,
  updateUserSchema,
  assignOperatorSchema,
} from './users.validation';
import { Role } from '@prisma/client';

const router = Router();
const controller = new UsersController();

// All routes require authentication
router.use(authenticate);

// Admin-only routes
router.get('/', isAdmin, controller.getAllUsers.bind(controller));
router.post('/', isAdmin, validate(createUserSchema), controller.createUser.bind(controller));
router.get('/:id', controller.getUserById.bind(controller));
router.put('/:id', isAdmin, validate(updateUserSchema), controller.updateUser.bind(controller));
router.delete('/:id', isAdmin, controller.deactivateUser.bind(controller));

// Supervisor-Operator assignment (Admin only)
router.post(
  '/:supervisorId/operators/:operatorId',
  isAdmin,
  validate(assignOperatorSchema),
  controller.assignOperatorToSupervisor.bind(controller)
);

// Get operators for a supervisor
router.get(
  '/:supervisorId/operators',
  allowRoles(Role.ADMIN, Role.SUPERVISOR),
  controller.getSupervisorOperators.bind(controller)
);

export default router;

