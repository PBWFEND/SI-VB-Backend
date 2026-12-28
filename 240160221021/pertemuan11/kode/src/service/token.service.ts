import "dotenv/config";
import jwt from "jsonwebtoken";

export type KlaimToken = { sub: number; role: string };

const ambilSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET di .env harus berisi secret acak minimal 32 byte");
  }
  return secret;
};

const JWT_SECRET = ambilSecret();

export const buatToken = ({ sub, role }: KlaimToken) => {
  const expiresIn = (process.env.JWT_EXPIRES_IN || "15m") as jwt.SignOptions["expiresIn"];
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
