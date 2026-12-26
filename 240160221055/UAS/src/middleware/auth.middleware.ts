import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { AppError, unauthorized, forbidden } from "../errors/app-error.js";
import { env } from "../config/env.js";

const VALID_ROLES = ["pengguna", "staf"];

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw unauthorized("Token tidak ditemukan");
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw unauthorized("Token tidak ditemukan");
  }

  const jwtSecret = env.JWT_SECRET;

  try {
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"],
    });

    if (typeof decoded === "string") {
      throw unauthorized("Token tidak valid");
    }

    const payload = decoded as JwtPayload & {
      role?: unknown;
    };

    const userId = Number(payload.sub);

    if (
      !payload.sub ||
      !Number.isInteger(userId) ||
      userId <= 0 ||
      typeof payload.role !== "string" ||
      !VALID_ROLES.includes(payload.role) ||
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number"
    ) {
      throw unauthorized("Token tidak valid");
    }

    res.locals.user = {
      id: userId,
      role: payload.role,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    next(unauthorized("Token tidak valid atau sudah kedaluwarsa"));
  }
};

export const authorizeRole = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = res.locals.user;

    if (!user || !allowedRoles.includes(user.role)) {
      throw forbidden("Akses ditolak: role Anda tidak memiliki izin untuk tindakan ini");
    }

    next();
  };
};
