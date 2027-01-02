export type ErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "VALIDATION_ERROR"
  | "PAYLOAD_TOO_LARGE"
  | "INTERNAL_SERVER_ERROR";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: ErrorCode,
    message: string,
    public details?: unknown,
    public isOperational: boolean = true,
  ) {
    super(message);
    this.name = "AppError";

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const badRequest = (message = "Permintaan tidak valid") =>
  new AppError(400, "BAD_REQUEST", message);

export const unauthorized = (message = "Autentikasi diperlukan") =>
  new AppError(401, "UNAUTHORIZED", message);

export const forbidden = (message = "Akses ditolak") =>
  new AppError(403, "FORBIDDEN", message);

export const notFound = (message = "Data tidak ditemukan") =>
  new AppError(404, "NOT_FOUND", message);

export const conflict = (message = "Terjadi bentrok pada data") =>
  new AppError(409, "CONFLICT", message);

export const validationError = (
  message = "Validasi data gagal",
  details?: unknown,
) => new AppError(422, "VALIDATION_ERROR", message, details);
