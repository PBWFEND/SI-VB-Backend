
import "dotenv/config";
import jwt, { SignOptions } from "jsonwebtoken";

export interface KlaimToken {
  sub: number;
  role: string;
}

// Memastikan JWT_SECRET tersedia dan minimal 32 karakter
function ambilSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "JWT_SECRET wajib tersedia dan minimal 32 byte."
    );
  }

  return secret;
}

// Membuat access token
export function buatToken(klaim: KlaimToken): string {
  const secret = ambilSecret();

  const expiresIn = (process.env.JWT_EXPIRES_IN ||
    "15m") as SignOptions["expiresIn"];

  return jwt.sign(
    {
      role: klaim.role,
    },
    secret,
    {
      algorithm: "HS256",
      subject: String(klaim.sub),
      expiresIn,
    }
  );
}

// Memverifikasi access token
export function verifikasiToken(
  token: string
): KlaimToken | null {
  try {
    const secret = ambilSecret();

    const payload = jwt.verify(token, secret, {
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
