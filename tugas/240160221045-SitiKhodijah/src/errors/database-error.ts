import { Prisma } from "../../prisma/generated/client.js";
import { AppError, createError } from "./app-error.js";

export function mapDatabaseError(error: unknown): AppError | null {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError
  ) {
    switch (error.code) {
      case "P2002":
        return createError.conflict("NIM atau email sudah terdaftar.");

      case "P2025":
        return createError.notFound("Data yang diminta tidak ditemukan.");

      case "P2003":
        return createError.badRequest(
          "Operasi gagal karena relasi data tidak valid."
        );

      default:
        return null;
    }
  }

  if (
    error instanceof Prisma.PrismaClientInitializationError
  ) {
    return new AppError(
      "Database sementara tidak dapat diakses.",
      503,
      "SERVICE_UNAVAILABLE"
    );
  }

  return null;
}
