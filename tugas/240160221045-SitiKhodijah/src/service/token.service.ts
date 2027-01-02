import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

export interface KlaimToken {
  sub: number;
  role: string;
}

// Membuat access token
export function buatToken(klaim: KlaimToken): string {
  return jwt.sign(
    {
      role: klaim.role,
    },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      subject: String(klaim.sub),
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );
}

// Memverifikasi access token
export function verifikasiToken(
  token: string
): KlaimToken | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload === "string" ||
      !payload.sub ||
      !/^\d+$/.test(payload.sub) ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    return {
      sub: Number(payload.sub),
      role: payload.role,
    };
  } catch {
    return null;
  }
}
