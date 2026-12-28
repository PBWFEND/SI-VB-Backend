// Error aplikasi: membawa status HTTP, kode stabil, dan detail yang aman untuk client
export type KodeError =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;

  constructor(pesan: string, statusCode: number, code: KodeError, details?: unknown) {
    super(pesan);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (details: unknown, pesan = "Data tidak valid") =>
  new AppError(pesan, 400, "VALIDATION_ERROR", details);
export const unauthorizedError = (pesan = "Autentikasi diperlukan") => new AppError(pesan, 401, "UNAUTHORIZED");
export const forbiddenError = (pesan = "Akses ditolak") => new AppError(pesan, 403, "FORBIDDEN");
export const notFoundError = (pesan = "Resource tidak ditemukan") => new AppError(pesan, 404, "NOT_FOUND");
export const conflictError = (pesan = "Data sudah ada") => new AppError(pesan, 409, "CONFLICT");
export const tooManyError = (pesan = "Terlalu banyak permintaan, coba lagi nanti") =>
  new AppError(pesan, 429, "TOO_MANY_REQUESTS");

// Dipakai controller lama: status diterjemahkan ke fungsi pembuat yang sesuai
export const errorDariStatus = (status: number, pesan: string, details?: unknown) => {
  if (status === 401) return unauthorizedError(pesan);
  if (status === 404) return notFoundError(pesan);
  if (status === 409) return conflictError(pesan);
  return validationError(details, pesan);
};
