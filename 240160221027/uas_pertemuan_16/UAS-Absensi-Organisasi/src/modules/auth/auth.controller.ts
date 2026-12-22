import type { Request, Response } from "express";
import { login, register } from "./auth.service.js";

export const registerController = async (req: Request, res: Response) => {
  const user = await register(req.body);
  res.status(201).json({ success: true, message: "Registrasi berhasil", data: user });
};

export const loginController = async (req: Request, res: Response) => {
  const result = await login(req.body);
  res.status(200).json({ success: true, message: "Login berhasil", data: result });
};
