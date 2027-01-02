
import { Request, Response, NextFunction } from "express";
import {
  KlaimToken,
  verifikasiToken,
} from "../service/token.service.js";

export interface RequestTerautentikasi extends Request {
  pengguna?: KlaimToken;
}

// Memeriksa token JWT
export function autentikasiWajib(
  req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Token autentikasi tidak ditemukan.",
    });
  }

  const token = authorization.substring(7).trim();

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Token autentikasi tidak ditemukan.",
    });
  }

  const klaim = verifikasiToken(token);

  if (!klaim) {
    return res.status(401).json({
      success: false,
      message: "Token tidak valid atau sudah kedaluwarsa.",
    });
  }

  req.pengguna = klaim;
  next();
}

// Memeriksa hak akses berdasarkan role
export function periksaRole(...roleDiizinkan: string[]) {
  return (
    req: RequestTerautentikasi,
    res: Response,
    next: NextFunction
  ) => {
    if (
      !req.pengguna ||
      !roleDiizinkan.includes(req.pengguna.role)
    ) {
      return res.status(403).json({
        success: false,
        message: "Anda tidak memiliki hak akses.",
      });
    }

    next();
  };
}
