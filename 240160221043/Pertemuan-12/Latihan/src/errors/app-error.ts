export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown,
    public isOperational: boolean = true,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (message: string = "Data tidak ditemukan") => {
  return new AppError(404, "NOT_FOUND", message);
};

export const forbidden = (message: string = "Akses ditolak") => {
  return new AppError(403, "FORBIDDEN", message);
};