import type { Response, NextFunction } from "express";
import type { AuthRequest } from "./auth.middleware.ts";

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
      return res.status(403).json({
        message: "Anda tidak memiliki akses ke resource ini",
      });
    }

    next();
  };
};
