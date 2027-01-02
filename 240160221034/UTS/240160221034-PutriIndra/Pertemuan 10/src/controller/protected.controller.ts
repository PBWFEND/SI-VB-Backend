import type { Request, Response } from "express";
import { prisma } from "../../client.ts";

interface AuthPayload {
  sub: string;
  email: string;
  role: string;
}

export function lihatProfil(req: Request, res: Response) {
  const auth = (req as Request & { auth?: AuthPayload }).auth;

  if (!auth) {
    return res.status(401).json({
      success: false,
      message: "Autentikasi diperlukan",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Profil berhasil diakses",
    data: {
      id: Number(auth.sub),
      email: auth.email,
      role: auth.role,
    },
  });
}

export async function lihatDaftarPengguna(
  _req: Request,
  res: Response,
) {
  const pengguna = await prisma.pengguna.findMany({
    select: {
      id: true,
      nim: true,
      nama: true,
      email: true,
      role: true,
    },
  });

  return res.status(200).json({
    success: true,
    message: "Daftar pengguna berhasil diambil",
    data: pengguna,
  });
}