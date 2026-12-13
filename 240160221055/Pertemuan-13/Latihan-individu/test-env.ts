process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test.db";
process.env.LOG_LEVEL = "error";
process.env.JWT_SECRET ||= "test-jwt-secret-key-minimum-16-chars";
process.env.JWT_EXPIRES_IN ||= "15m";
process.env.ALLOWED_ORIGINS ||= "http://localhost:5173";
