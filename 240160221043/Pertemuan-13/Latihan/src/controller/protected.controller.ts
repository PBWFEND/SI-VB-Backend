import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.ts";

export const getMe = (req: AuthRequest, res: Response) => {
  return res.status(200).json({
    message: "Data pengguna berhasil diambil",
    data: req.user,
  });
};

export const getPengguna = (req: AuthRequest, res: Response) => {
  return res.status(200).json({
    message: "Akses dosen berhasil",
    data: {
      informasi: "Endpoint ini hanya dapat diakses oleh dosen",
      pengguna: req.user,
    },
  });
};

export const getStaf = (req: AuthRequest, res: Response) => {
  return res.status(200).json({
    message: "Akses staf berhasil",
    data: {
      informasi: "Endpoint ini hanya dapat diakses oleh staf",
      pengguna: req.user,
    },
  });
};