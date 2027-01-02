
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import { unauthorizedError } from "../errors/app-error.ts";

// Menambahkan informasi pengguna pada Express Request
declare global {
  namespace Express {
    interface Request {
      pengguna?: {
        id: number;
        role: string;
      };
    }
  }
}

// Memeriksa token JWT pengguna
export const autentikasi = (
  request: Request,
  _response: Response,
  next: NextFunction,
) => {
  const authorization = request.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    throw unauthorizedError("Token autentikasi diperlukan");
  }

  const token = authorization.slice(7);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      typeof payload.role !== "string"
    ) {
      throw unauthorizedError("Token tidak valid");
    }

    const id = Number(payload.sub);

    if (!Number.isSafeInteger(id) || id <= 0) {
      throw unauthorizedError("Token tidak valid");
    }

    request.pengguna = {
      id,
      role: payload.role,
    };

    next();
  } catch {
    throw unauthorizedError("Token tidak valid atau sudah kedaluwarsa");
  }
};
