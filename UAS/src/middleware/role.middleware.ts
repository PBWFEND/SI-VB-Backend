
import type { Request, Response, NextFunction } from "express";
import { forbiddenError, unauthorizedError } from "../errors/app-error.ts";

// Memeriksa apakah role pengguna memiliki izin
export const otorisasi = (...rolesDiizinkan: string[]) => {
  return (
    request: Request,
    _response: Response,
    next: NextFunction,
  ) => {
    if (!request.pengguna) {
      throw unauthorizedError("Autentikasi diperlukan");
    }

    if (!rolesDiizinkan.includes(request.pengguna.role)) {
      throw forbiddenError("Kamu tidak memiliki izin untuk mengakses resource ini");
    }

    next();
  };
};
