
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    details?: unknown,
    isOperational = true,
  ) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function validationError(
  details?: unknown,
  message = "Data tidak valid",
): AppError {
  return new AppError(message, 400, "VALIDATION_ERROR", details);
}

export function notFoundError(
  message = "Resource tidak ditemukan",
): AppError {
  return new AppError(message, 404, "NOT_FOUND");
}

export function conflictError(
  message = "Data sudah ada",
): AppError {
  return new AppError(message, 409, "CONFLICT");
}

export function unauthorizedError(
  message = "Autentikasi diperlukan",
): AppError {
  return new AppError(message, 401, "UNAUTHORIZED");
}

export function forbiddenError(
  message = "Kamu tidak memiliki akses",
): AppError {
  return new AppError(message, 403, "FORBIDDEN");
}
