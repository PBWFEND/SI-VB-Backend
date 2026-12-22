import { Router } from "express";
import * as controller from "./absensi.controller.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { authenticate, authorizeAdmin } from "../../middleware/auth.middleware.js";
import { createAbsensiSchema, updateAbsensiSchema } from "./absensi.schema.js";

const router = Router();

const validate = (schema: typeof createAbsensiSchema | typeof updateAbsensiSchema) =>
  (req: import("express").Request, _res: import("express").Response, next: import("express").NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return next(parsed.error);
    req.body = parsed.data;
    next();
  };

router.use(authenticate);
router.get("/", asyncHandler(controller.list));
router.get("/:id", asyncHandler(controller.detail));
router.post("/", authorizeAdmin, validate(createAbsensiSchema), asyncHandler(controller.create));
router.patch("/:id", authorizeAdmin, validate(updateAbsensiSchema), asyncHandler(controller.update));
router.delete("/:id", authorizeAdmin, asyncHandler(controller.remove));

export default router;
