
import type { Request, Response } from "express";
import { registrasi, login } from "../auth/auth.service.ts";
import {
  periksaRegistrasi,
  periksaLogin,
} from "../auth/validasi-auth.ts";
import { validationError } from "../errors/app-error.ts";

// Controller registrasi
export const handlerRegistrasi = async (
  request: Request,
  response: Response,
) => {
  const kesalahan = periksaRegistrasi(request.body);

  if (kesalahan.length > 0) {
    throw validationError(kesalahan);
  }

  const pengguna = await registrasi(request.body);

  return response.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: pengguna,
  });
};

// Controller login
export const handlerLogin = async (
  request: Request,
  response: Response,
) => {
  const kesalahan = periksaLogin(request.body);

  if (kesalahan.length > 0) {
    throw validationError(kesalahan);
  }

  const hasil = await login(request.body);

  return response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: hasil,
  });
};
