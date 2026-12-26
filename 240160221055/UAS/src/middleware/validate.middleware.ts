
// ============================================================
// CENTRALIZED VALIDATION HELPERS
//
// Fungsi-fungsi pembantu untuk validasi input secara konsisten
// di seluruh controller. Menggunakan type guard TypeScript agar
// tidak ada type assertion `as` yang tidak aman.
// ============================================================

/** Periksa apakah nilai adalah object biasa (bukan null dan bukan array) */
export const isPlainObject = (
  value: unknown
): value is Record<string, unknown> => {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};

/** Parse string route parameter menjadi integer positif aman (> 0) */
export const parsePositiveId = (value: unknown): number | null => {
  if (typeof value !== "string") {
    return null;
  }
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id)) {
    return null;
  }
  return id;
};

/** Periksa apakah nilai adalah string tidak kosong */
export const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === "string" && value.trim() !== "";
};

/** Periksa apakah nilai adalah integer positif (> 0) */
export const isPositiveInteger = (value: unknown): value is number => {
  return (
    typeof value === "number" && Number.isInteger(value) && value > 0
  );
};

/** Periksa apakah nilai adalah integer >= 0 */
export const isNonNegativeInteger = (value: unknown): value is number => {
  return (
    typeof value === "number" && Number.isInteger(value) && value >= 0
  );
};

/** Validasi format email sederhana */
export const isValidEmail = (value: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

/** Validasi tahun terbit */
export const isValidYear = (value: unknown): value is number => {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1000 &&
    value <= 2100
  );
};

/** Periksa panjang string dalam rentang [min, max] */
export const isStringInLength = (
  value: string,
  min: number,
  max: number
): boolean => {
  const len = value.trim().length;
  return len >= min && len <= max;
};

// ============================================================
// BATAS PANJANG FIELD — satu tempat, mudah diaudit
// ============================================================

export const LIMITS = {
  // Autentikasi
  NAMA_MIN: 2,
  NAMA_MAX: 100,
  EMAIL_MAX: 254,       // RFC 5321
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 72,     // batas aman scrypt/bcrypt

  // Buku
  JUDUL_MIN: 3,
  JUDUL_MAX: 100,
  PENULIS_MIN: 2,
  PENULIS_MAX: 100,
  TAHUN_MIN: 1000,
  TAHUN_MAX: 2100,
  STOK_MAX: 10_000,

  // Query param
  QUERY_STRING_MAX: 100,
} as const;
