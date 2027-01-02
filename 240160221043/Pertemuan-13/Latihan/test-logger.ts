import { logger } from "./src/logger/logger.ts";

// Pengujian LOG_LEVEL
logger.debug("Ini pesan debug");
logger.info("Ini pesan info");
logger.warn("Ini pesan warning");
logger.error("Ini pesan error");

// Pengujian redaksi data sensitif
logger.info("Pengguna berhasil login", {
  nama: "Salwa",
  email: "salwa@example.com",
  password: "rahasia123",
  passwordHash: "hash-rahasia",
  token: "token-rahasia",
  authorization: "Bearer secret-token",
  cookie: "session-secret",
  apiKey: "api-key-rahasia",

  profile: {
    nama: "Salwa",
    password: "password-bersarang",
    token: "token-bersarang",
  },
});