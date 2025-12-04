import { Router } from 'express';
import { ProductsController } from './products.controller';
import { authenticate, allowRoles } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { createProductSchema, updateProductSchema } from './products.validation';
import { Role } from '@prisma/client';

const router = Router();
const controller = new ProductsController();

// All routes require authentication
router.use(authenticate);

// Product CRUD
router.get('/', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getAllProducts.bind(controller));
router.post('/', allowRoles(Role.ADMIN, Role.SUPERVISOR), validate(createProductSchema), controller.createProduct.bind(controller));
router.get('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR, Role.OPERATOR, Role.CLIENT), controller.getProductById.bind(controller));
router.put('/:id', allowRoles(Role.ADMIN, Role.SUPERVISOR), validate(updateProductSchema), controller.updateProduct.bind(controller));
router.delete('/:id', allowRoles(Role.ADMIN), controller.deleteProduct.bind(controller));

export default router;

