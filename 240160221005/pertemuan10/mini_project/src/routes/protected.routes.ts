import { Router } from 'express';
import * as controller from '../controller/protected.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';

const router = Router();

router.use(authenticate); // Semua route di bawah ini butuh login

router.get('/me', controller.getMe); // Bisa diakses DOSEN & MAHASISWA
router.get('/pengguna', authorize('DOSEN'), controller.getPengguna); // Hanya DOSEN

export default router;