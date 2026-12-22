import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

export interface TokenUser {
  id: number;
  email: string;
  role: "ADMIN" | "ANGGOTA";
}

declare global {
  namespace Express {
    interface Request {
      user?: TokenUser;
    }
  }
}

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.header("Authorization");
  if (!header?.startsWith("Bearer ")) {
    return next(new HttpError(401, "UNAUTHORIZED", "Token Bearer diperlukan"));
  }

  try {
    const token = header.slice(7);
    req.user = jwt.verify(token, env.JWT_SECRET) as TokenUser;
    next();
  } catch {
    next(new HttpError(401, "INVALID_TOKEN", "Token tidak valid atau kedaluwarsa"));
  }
};

export const authorizeAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "ADMIN") {
    return next(new HttpError(403, "FORBIDDEN", "Akses khusus admin"));
  }
  next();
};
