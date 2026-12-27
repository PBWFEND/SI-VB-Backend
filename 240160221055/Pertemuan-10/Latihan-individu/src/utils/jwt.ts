import { createHmac, timingSafeEqual } from "node:crypto";

export const VALID_ROLES = ["anggota", "admin", "staf"] as const;
export type AppRole = (typeof VALID_ROLES)[number];

export interface AccessTokenPayload {
  sub: number;
  email: string;
  role: AppRole;
  iat: number;
  exp: number;
}

export type TokenErrorCode = "TOKEN_EXPIRED" | "TOKEN_INVALID";

export class TokenError extends Error {
  code: TokenErrorCode;

  constructor(code: TokenErrorCode, message: string) {
    super(message);
    this.name = "TokenError";
    this.code = code;
  }
}

export const DEFAULT_ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 menit (900 detik)

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.trim() === "") {
    throw new Error("JWT_SECRET belum dikonfigurasi pada environment variable");
  }

  return secret;
};

export const getAccessTokenTtlSeconds = (): number => {
  const raw = process.env.JWT_EXPIRES_IN_SECONDS;

  if (!raw) {
    return DEFAULT_ACCESS_TOKEN_TTL_SECONDS;
  }

  const parsed = Number(raw);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return DEFAULT_ACCESS_TOKEN_TTL_SECONDS;
  }

  return parsed;
};

const toBase64Url = (value: string | Buffer): string => {
  return Buffer.from(value)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
};

const fromBase64Url = (value: string): Buffer => {
  if (!/^[A-Za-z0-9\-_]+$/.test(value)) {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  const padded = value.padEnd(
    value.length + ((4 - (value.length % 4)) % 4),
    "="
  );
  const base64 = padded.replaceAll("-", "+").replaceAll("_", "/");
  return Buffer.from(base64, "base64");
};

const createSignature = (signingInput: string, secret: string): Buffer => {
  return createHmac("sha256", secret).update(signingInput).digest();
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

export const isAppRole = (value: unknown): value is AppRole => {
  return (
    typeof value === "string" &&
    (VALID_ROLES as readonly string[]).includes(value)
  );
};

export const signAccessToken = (
  user: { sub: number; email: string; role: AppRole },
  options?: { expiresInSeconds?: number; secret?: string }
): { token: string; expiresIn: number } => {
  const secret = options?.secret ?? getJwtSecret();
  const expiresIn = options?.expiresInSeconds ?? getAccessTokenTtlSeconds();
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + expiresIn;

  const header = { alg: "HS256", typ: "JWT" };
  const payload: AccessTokenPayload = {
    sub: user.sub,
    email: user.email,
    role: user.role,
    iat,
    exp,
  };

  const headerEncoded = toBase64Url(JSON.stringify(header));
  const payloadEncoded = toBase64Url(JSON.stringify(payload));
  const signingInput = `${headerEncoded}.${payloadEncoded}`;
  const signature = toBase64Url(createSignature(signingInput, secret));

  return {
    token: `${signingInput}.${signature}`,
    expiresIn,
  };
};

export const verifyAccessToken = (
  token: string,
  options?: { secret?: string }
): AccessTokenPayload => {
  const secret = options?.secret ?? getJwtSecret();
  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  const [headerEncoded, payloadEncoded, signatureEncoded] = parts;

  if (!headerEncoded || !payloadEncoded || !signatureEncoded) {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  let header: unknown;
  let payload: unknown;

  try {
    header = JSON.parse(fromBase64Url(headerEncoded).toString("utf8"));
    payload = JSON.parse(fromBase64Url(payloadEncoded).toString("utf8"));
  } catch {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  if (
    !isPlainObject(header) ||
    header.alg !== "HS256" ||
    header.typ !== "JWT"
  ) {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  const signingInput = `${headerEncoded}.${payloadEncoded}`;
  const expectedSignature = createSignature(signingInput, secret);
  const providedSignature = fromBase64Url(signatureEncoded);

  if (
    providedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(providedSignature, expectedSignature)
  ) {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  if (!isPlainObject(payload)) {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  const { sub, email, role, iat, exp } = payload;

  if (
    typeof sub !== "number" ||
    !Number.isInteger(sub) ||
    sub <= 0 ||
    typeof email !== "string" ||
    email.trim() === "" ||
    !isAppRole(role) ||
    typeof iat !== "number" ||
    !Number.isFinite(iat) ||
    typeof exp !== "number" ||
    !Number.isFinite(exp)
  ) {
    throw new TokenError("TOKEN_INVALID", "Token tidak valid atau rusak");
  }

  // Verifikasi klaim exp wajib dilakukan pada setiap request.
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (exp <= nowSeconds) {
    throw new TokenError("TOKEN_EXPIRED", "Token sudah kedaluwarsa");
  }

  return {
    sub,
    email,
    role,
    iat,
    exp,
  };
};
