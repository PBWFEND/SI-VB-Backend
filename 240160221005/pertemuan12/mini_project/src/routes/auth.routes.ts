import { Router } from 'express';
import * as controller from '../controller/auth.controller';
import { validateRegister, validateLogin } from '../validators/auth.validator';
import { authLimiter } from '../middlewares/rateLimiter';

const router = Router();

router.post('/register', authLimiter, validateRegister, controller.register);
router.post('/login', authLimiter, validateLogin, controller.login);

export default router;