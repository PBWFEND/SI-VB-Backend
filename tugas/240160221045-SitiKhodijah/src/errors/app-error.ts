export type ErrorCode =
  | "VALIDATION_ERROR"
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "SERVICE_UNAVAILABLE";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    code: ErrorCode,
    isOperational = true
  ) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export const createError = {
  validation: (message: string) =>
    new AppError(message, 400, "VALIDATION_ERROR"),

  badRequest: (message: string) =>
    new AppError(message, 400, "BAD_REQUEST"),

  unauthorized: (message = "Autentikasi diperlukan.") =>
    new AppError(message, 401, "UNAUTHORIZED"),

  forbidden: (message = "Anda tidak memiliki hak akses.") =>
    new AppError(message, 403, "FORBIDDEN"),

  notFound: (message = "Data tidak ditemukan.") =>
    new AppError(message, 404, "NOT_FOUND"),

  conflict: (message = "Data sudah tersedia.") =>
    new AppError(message, 409, "CONFLICT"),

  rateLimited: (message = "Terlalu banyak permintaan.") =>
    new AppError(message, 429, "RATE_LIMITED"),

  internal: (message = "Terjadi kesalahan pada server.") =>
    new AppError(message, 500, "INTERNAL_ERROR", false),

  serviceUnavailable: (message = "Layanan sementara tidak tersedia.") =>
    new AppError(message, 503, "SERVICE_UNAVAILABLE"),
};
