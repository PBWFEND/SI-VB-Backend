import jwt from "jsonwebtoken";
import { konfigurasi } from "../config/env.ts";

export type KlaimToken = { sub: number; role: string };

const JWT_SECRET = konfigurasi.jwtSecret;

export const buatToken = ({ sub, role }: KlaimToken) => {
  const expiresIn = konfigurasi.jwtExpiresIn as jwt.SignOptions["expiresIn"];
  return jwt.sign({ sub, role }, JWT_SECRET, { algorithm: "HS256", expiresIn });
};

export const verifikasiToken = (token: string): KlaimToken | null => {
  try {
    const hasil: unknown = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof hasil !== "object" || hasil === null) return null;
    const { sub, role, exp } = hasil as Record<string, unknown>;
    if (typeof sub !== "number" || typeof role !== "string" || typeof exp !== "number") return null;
    return { sub, role };
  } catch {
    return null;
  }
};
