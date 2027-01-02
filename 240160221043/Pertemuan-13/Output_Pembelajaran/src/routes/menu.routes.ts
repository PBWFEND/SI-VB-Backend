import { Router } from "express";
import * as menuController from "../controller/menu.controller.ts";
import { menuCreateLimiter } from "../middleware/rate-limit.middleware.ts";

const router = Router();

router.get("/", menuController.getAllMenu);
router.get("/:id", menuController.getMenuById);
router.post("/", menuCreateLimiter, menuController.createMenu);
router.patch("/:id", menuController.updateMenu);
router.delete("/:id", menuController.deleteMenu);

export default router;