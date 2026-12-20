export interface FieldError {
  field: string;
  message: string;
}

export type ErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'DATABASE_ERROR'
  | 'INTERNAL_ERROR';

export default class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly errors?: FieldError[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    code: ErrorCode,
    message: string,
    errors?: FieldError[],
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.isOperational = true;
  }

  static badRequest(message = 'Permintaan tidak valid', errors?: FieldError[]) {
    return new AppError(400, 'BAD_REQUEST', message, errors);
  }

  static validation(message = 'Validasi input gagal', errors?: FieldError[]) {
    return new AppError(400, 'VALIDATION_ERROR', message, errors);
  }

  static unauthorized(message = 'Autentikasi diperlukan') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message = 'Akses ditolak') {
    return new AppError(403, 'FORBIDDEN', message);
  }

  static notFound(message = 'Resource tidak ditemukan') {
    return new AppError(404, 'NOT_FOUND', message);
  }

  static conflict(message = 'Data unik sudah ada', errors?: FieldError[]) {
    return new AppError(409, 'CONFLICT', message, errors);
  }

  static rateLimited(message = 'Terlalu banyak permintaan') {
    return new AppError(429, 'RATE_LIMITED', message);
  }

  static internal(message = 'Terjadi kesalahan internal pada server.') {
    return new AppError(500, 'INTERNAL_ERROR', message);
  }
}