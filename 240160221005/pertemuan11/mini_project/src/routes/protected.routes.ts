import { Router } from 'express';
import * as controller from '../controller/protected.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';

const router = Router();

router.use(authenticate); // Wajib token
router.get('/me', controller.getMe);
router.get('/pengguna', authorize('DOSEN'), controller.getPengguna);

export default router;