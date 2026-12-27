import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/auth.middleware.js";
import { getStafRingkasan } from "../controllers/staf.controller.js";

const router = Router();

router.get("/ringkasan", authenticate, authorizeRoles("staf"), getStafRingkasan);

export default router;
