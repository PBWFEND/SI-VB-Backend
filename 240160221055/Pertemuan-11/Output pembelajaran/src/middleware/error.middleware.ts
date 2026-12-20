import type { Request, Response, NextFunction } from "express";

// ============================================================
// ERROR HANDLER YANG AMAN
//
// Kriteria keamanan:
// - Tidak pernah membocorkan stack trace di production
// - Menangani semua jenis error:
//   • SyntaxError (JSON tidak valid)        → 400
//   • payload terlalu besar (body-parser)   → 413
//   • error validasi kustom                 → 400
//   • error internal tidak dikenal          → 500
// - Di development (NODE_ENV=development) detail error
//   ditampilkan untuk kemudahan debugging.
// ============================================================

const isDev = process.env.NODE_ENV === "development";

// Tipe untuk error dengan statusCode opsional
interface AppError extends Error {
  statusCode?: number;
  status?: number;
  type?: string;
}

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
};

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  // next wajib ada agar Express mengenali ini sebagai error handler (4-arg)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) => {
  // Log ke server (tidak dikirim ke klien)
  console.error("[ErrorHandler]", error);

  // ── Payload terlalu besar (body-parser) ──────────────────
  // Express 5 / body-parser melempar error dengan status 413
  if (
    error instanceof Error &&
    (error as AppError).status === 413
  ) {
    res.status(413).json({
      message: "Ukuran permintaan melebihi batas yang diizinkan (maks 10 KB)",
    });
    return;
  }

  // ── JSON tidak valid ─────────────────────────────────────
  // body-parser melempar SyntaxError saat JSON rusak
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({
      message: "Format JSON tidak valid",
    });
    return;
  }

  // ── Error Prisma yang dikenal ────────────────────────────
  if (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
  ) {
    const prismaCode = (error as { code: string }).code;

    // P2002: Unique constraint failed
    if (prismaCode === "P2002") {
      res.status(409).json({
        message: "Data sudah ada (duplikasi data)",
      });
      return;
    }

    // P2003: Foreign key constraint failed
    if (prismaCode === "P2003") {
      res.status(409).json({
        message: "Operasi gagal karena data terkait dengan entitas lain",
      });
      return;
    }

    // P2025: Record not found
    if (prismaCode === "P2025") {
      res.status(404).json({
        message: "Data tidak ditemukan",
      });
      return;
    }
  }

  // ── Error dengan statusCode kustom ───────────────────────
  if (error instanceof Error) {
    const appErr = error as AppError;
    const statusCode =
      appErr.statusCode ?? appErr.status ?? 500;

    // Hanya expose message jika bukan 5xx atau di development
    const isSafeStatus = statusCode < 500;

    res.status(statusCode).json({
      message: isSafeStatus
        ? appErr.message
        : "Terjadi kesalahan pada server",
      // Detail hanya di development dan bukan 5xx
      ...(isDev && {
        detail: appErr.message,
        stack: appErr.stack,
      }),
    });
    return;
  }

  // ── Fallback untuk error non-Error ───────────────────────
  res.status(500).json({
    message: "Terjadi kesalahan pada server",
  });
};
