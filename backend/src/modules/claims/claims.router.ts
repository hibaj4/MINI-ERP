import { Router } from 'express';
import { ClaimsController } from './claims.controller';
import { authenticate, allowRoles } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { uploadSingle } from '../../middlewares/upload';
import {
  createClaimSchema,
  updateClaimSchema,
  assignClaimSchema,
  updateStatusSchema,
  addCommentSchema,
} from './claims.validation';
import { Role } from '@prisma/client';

const router = Router();
const controller = new ClaimsController();

// All routes require authentication
router.use(authenticate);

// Claim CRUD
router.get('/', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getAllClaims.bind(controller));
router.post('/', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), validate(createClaimSchema), controller.createClaim.bind(controller));
router.get('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getClaimById.bind(controller));
router.put('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(updateClaimSchema), controller.updateClaim.bind(controller));

// Claim actions
router.post('/:id/assign', allowRoles(Role.ADMIN, Role.SUPERVISOR), validate(assignClaimSchema), controller.assignClaim.bind(controller));
router.put('/:id/status', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR), validate(updateStatusSchema), controller.updateStatus.bind(controller));

// Comments
router.get('/:id/comments', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getClaimComments.bind(controller));
router.post('/:id/comments', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), validate(addCommentSchema), controller.addComment.bind(controller));

// Files
router.post('/:id/files', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), uploadSingle, controller.uploadFile.bind(controller));
router.get('/:id/files', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getClaimFiles.bind(controller));
router.get('/:id/files/:fileId/download', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.downloadFile.bind(controller));
router.delete('/:id/files/:fileId', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.deleteClaimFile.bind(controller));

export default router;

