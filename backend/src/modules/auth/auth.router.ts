import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authenticate } from '../../middlewares/auth';
import { validate } from '../../middlewares/validation';
import { loginSchema, registerSchema } from './auth.validation';
import { isAdmin } from '../../middlewares/auth';

const router = Router();
const controller = new AuthController();

router.post('/login', validate(loginSchema), controller.login.bind(controller));
router.post('/register', authenticate, isAdmin, validate(registerSchema), controller.register.bind(controller));
router.get('/me', authenticate, controller.getMe.bind(controller));

export default router;

