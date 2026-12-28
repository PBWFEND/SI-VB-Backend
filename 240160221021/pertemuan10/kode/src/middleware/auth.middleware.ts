import type { NextFunction, Request, Response } from "express";
import { verifikasiToken } from "../service/token.service.ts";

export const autentikasiWajib = (request: Request, response: Response, next: NextFunction) => {
  const header = request.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    response.status(401).json({ success: false, message: "Token tidak ditemukan" });
    return;
  }

  const klaim = verifikasiToken(header.slice("Bearer ".length).trim());
  if (!klaim) {
    response.status(401).json({ success: false, message: "Token tidak valid atau kedaluwarsa" });
    return;
  }

  response.locals.klaim = klaim;
  next();
};

export const periksaRole =
  (...roleDiizinkan: string[]) =>
  (_request: Request, response: Response, next: NextFunction) => {
    const role: unknown = response.locals.klaim?.role;
    if (typeof role !== "string" || !roleDiizinkan.includes(role)) {
      response.status(403).json({ success: false, message: "Anda tidak memiliki izin untuk endpoint ini" });
      return;
    }
    next();
  };
