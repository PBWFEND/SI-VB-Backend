export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "BAD_REQUEST"
  | "TOO_MANY_REQUESTS"
  | "DATABASE_ERROR"
  | "INTERNAL_SERVER_ERROR";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    code: ErrorCode,
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

// ── Factory Functions Terstandar ──────────────────────────────

export const notFound = (
  message = "Resource tidak ditemukan",
  details?: unknown
) => new AppError(404, "NOT_FOUND", message, details);

export const forbidden = (
  message = "Akses ditolak: Anda tidak memiliki izin untuk tindakan ini",
  details?: unknown
) => new AppError(403, "FORBIDDEN", message, details);

export const badRequest = (
  message = "Permintaan tidak valid",
  details?: unknown
) => new AppError(400, "BAD_REQUEST", message, details);

export const validationError = (
  message = "Validasi data gagal",
  details?: unknown
) => new AppError(400, "VALIDATION_ERROR", message, details);

export const unauthorized = (
  message = "Autentikasi diperlukan untuk mengakses resource ini",
  details?: unknown
) => new AppError(401, "UNAUTHORIZED", message, details);

export const conflict = (
  message = "Terjadi konflik sumber daya (pesan diperbarui)",
  details?: unknown
) => new AppError(409, "CONFLICT", message, details);

export const conflictError = conflict;

export const internalError = (
  message = "Terjadi kesalahan internal pada server",
  details?: unknown
) => new AppError(500, "INTERNAL_SERVER_ERROR", message, details);
