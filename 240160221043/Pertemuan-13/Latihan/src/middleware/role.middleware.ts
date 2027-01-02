import type { Response, NextFunction } from "express";
import type { AuthRequest } from "./auth.middleware.ts";
import { forbidden } from "../errors/app-error.ts";

export const authorizeRole = (...allowedRoles: string[]) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Pengguna belum terautentikasi",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(forbidden("Anda tidak memiliki akses ke resource ini"));
    }

    next();
  };
};