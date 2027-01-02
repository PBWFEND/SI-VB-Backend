import type { Request, Response, NextFunction } from "express";
import {
  type KlaimToken,
  verifikasiToken,
} from "../service/token.service.js";
import { createError } from "../errors/app-error.js";

export interface RequestTerautentikasi extends Request {
  pengguna?: KlaimToken;
}

// Memeriksa token JWT
export function autentikasiWajib(
  req: RequestTerautentikasi,
  _res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(
      createError.unauthorized("Token autentikasi tidak ditemukan.")
    );
  }

  const token = authorization.substring(7).trim();

  if (!token) {
    return next(
      createError.unauthorized("Token autentikasi tidak ditemukan.")
    );
  }

  const klaim = verifikasiToken(token);

  if (!klaim) {
    return next(
      createError.unauthorized("Token tidak valid atau sudah kedaluwarsa.")
    );
  }

  req.pengguna = klaim;
  next();
}

// Memeriksa hak akses berdasarkan role
export function periksaRole(...roleDiizinkan: string[]) {
  return (
    req: RequestTerautentikasi,
    _res: Response,
    next: NextFunction
  ) => {
    if (
      !req.pengguna ||
      !roleDiizinkan.includes(req.pengguna.role)
    ) {
      return next(createError.forbidden());
    }

    next();
  };
}
