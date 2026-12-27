import type { Request, Response, NextFunction } from "express";
import {
  TokenError,
  verifyAccessToken,
  type AppRole,
} from "../utils/jwt.js";

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== "string") {
    res.status(401).json({
      message: "Token autentikasi wajib disertakan",
    });
    return;
  }

  const parts = authHeader.trim().split(/\s+/);

  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    res.status(401).json({
      message: "Format header Authorization harus Bearer <token>",
    });
    return;
  }

  try {
    req.user = verifyAccessToken(parts[1]);
    next();
  } catch (error) {
    if (error instanceof TokenError) {
      res.status(401).json({
        message: error.message,
      });
      return;
    }

    next(error);
  }
};

export const authorizeRoles = (...allowedRoles: AppRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({
        message: "Autentikasi diperlukan",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        message: "Akses ditolak: role tidak sesuai",
      });
      return;
    }

    next();
  };
};
