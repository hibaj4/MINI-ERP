import { Router } from 'express';
import { ClientsController } from './clients.controller';
import { authenticate, allowRoles } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import {
  createClientSchema,
  updateClientSchema,
  assignProductSchema,
  addCommentSchema,
} from './clients.validation';
import { Role } from '@prisma/client';

const router = Router();
const controller = new ClientsController();

// All routes require authentication
router.use(authenticate);

// Client CRUD
router.get('/', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getAllClients.bind(controller));
router.post('/', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(createClientSchema), controller.createClient.bind(controller));
router.get('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getClientById.bind(controller));
router.put('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(updateClientSchema), controller.updateClient.bind(controller));

// Client products
router.get('/:id/products', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getClientProducts.bind(controller));
router.post('/:id/products', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(assignProductSchema), controller.assignProduct.bind(controller));
router.delete('/:id/products/:productId', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), controller.removeProduct.bind(controller));

// Client income
router.get('/:id/income', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), controller.calculateIncome.bind(controller));

// Comments
router.get('/:id/comments', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), controller.getClientComments.bind(controller));
router.post('/:id/comments', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(addCommentSchema), controller.addComment.bind(controller));

// Activity
router.get('/:id/activity', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), controller.getClientActivity.bind(controller));

export default router;

