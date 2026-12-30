import type { Request, Response, NextFunction } from "express";
import * as authService from "../service/auth.service";

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as authService.RegisterInput;
    if (typeof body !== "object" || body === null) {
      return res.status(400).json({ message: "Body harus berupa object JSON" });
    }

    const v = authService.validateRegister(body);
    if (!v.ok) {
      return res.status(400).json({ message: "Validasi gagal", errors: v.errors });
    }

    const existing = await authService.findPenggunaByEmail(v.data.email);
    if (existing) {
      return res.status(409).json({ message: "Email telah terdaftar" });
    }

    const pengguna = await authService.registerPengguna(v.data);
    res.status(201).json({ message: "Akun berhasil dibuat", data: pengguna });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res.status(409).json({ message: "Email telah terdaftar" });
    }
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as authService.LoginInput;
    if (typeof body !== "object" || body === null) {
      return res.status(400).json({ message: "Body harus berupa object JSON" });
    }

    const v = authService.validateLogin(body);
    if (!v.ok) {
      return res.status(400).json({ message: "Validasi gagal", errors: v.errors });
    }

    const pengguna = await authService.loginPengguna(v.data);
    if (!pengguna) {
      return res.status(401).json({ message: "Kredensial tidak valid" });
    }

    res.status(200).json({ message: "Login berhasil", data: pengguna });
  } catch (err) {
    next(err);
  }
}