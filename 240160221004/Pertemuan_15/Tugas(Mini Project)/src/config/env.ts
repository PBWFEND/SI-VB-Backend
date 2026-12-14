import dotenv from "dotenv";
dotenv.config();

const requiredEnvs = ["DATABASE_URL", "JWT_SECRET"];
const missingEnvs = requiredEnvs.filter((key) => !process.env[key]);
if (missingEnvs.length > 0) {
  console.error(`❌ FATAL ERROR: Environment variable tidak ditemukan: ${missingEnvs.join(", ")}`);
  process.exit(1);
}

export const ENV = {
  PORT: parseInt(process.env.PORT || "3008", 10),
  DATABASE_URL: process.env.DATABASE_URL!,
  JWT_SECRET: process.env.JWT_SECRET!,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "15m",
  NODE_ENV: process.env.NODE_ENV || "development",
};