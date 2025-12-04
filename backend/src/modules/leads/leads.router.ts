import { Router } from 'express';
import { LeadsController } from './leads.controller';
import { authenticate, allowRoles } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import {
  createLeadSchema,
  updateLeadSchema,
  assignLeadSchema,
  convertLeadSchema,
  addCommentSchema,
} from './leads.validation';
import { Role } from '@prisma/client';

const router = Router();
const controller = new LeadsController();

// All routes require authentication
router.use(authenticate);

// Lead CRUD
router.get('/', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), controller.getAllLeads.bind(controller));
router.post('/', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(createLeadSchema), controller.createLead.bind(controller));
router.get('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), controller.getLeadById.bind(controller));
router.put('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(updateLeadSchema), controller.updateLead.bind(controller));
router.delete('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR), controller.deleteLead.bind(controller));

// Lead actions
router.post('/:id/assign', allowRoles(Role.ADMIN, Role.SUPERVISOR), validate(assignLeadSchema), controller.assignLead.bind(controller));
router.post('/:id/convert', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(convertLeadSchema), controller.convertLead.bind(controller));

// Comments
router.get('/:id/comments', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), controller.getLeadComments.bind(controller));
router.post('/:id/comments', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(addCommentSchema), controller.addComment.bind(controller));

export default router;

