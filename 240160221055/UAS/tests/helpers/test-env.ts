process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test.db";
process.env.LOG_LEVEL = "error";
process.env.JWT_SECRET ||= "test-jwt-secret-key-minimum-16-chars";
process.env.JWT_EXPIRES_IN ||= "15m";
process.env.CORS_ORIGIN ||= "http://localhost:5173";
process.env.ALLOWED_ORIGINS ||= "http://localhost:5173";
process.env.BATAS_TUTUP_MS ||= "10000";
