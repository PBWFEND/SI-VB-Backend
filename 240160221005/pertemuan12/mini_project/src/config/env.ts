import dotenv from 'dotenv';

dotenv.config();

const VALID_NODE_ENVS = ['development', 'test', 'production'] as const;

function fail(message: string): never {
  console.error(`[ENV VALIDATION ERROR] ${message}`);
  process.exit(1);
}

function getRequired(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    fail(`Environment variable ${name} wajib diisi.`);
  }
  return value.trim();
}

function parsePort(raw: string): number {
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    fail(`PORT harus bilangan bulat 1-65535 (diterima: "${raw}").`);
  }
  return port;
}

function parseNodeEnv(raw: string): (typeof VALID_NODE_ENVS)[number] {
  if (!(VALID_NODE_ENVS as readonly string[]).includes(raw)) {
    fail(`NODE_ENV harus salah satu dari: ${VALID_NODE_ENVS.join(', ')} (diterima: "${raw}").`);
  }
  return raw as (typeof VALID_NODE_ENVS)[number];
}

function parseJwtSecret(raw: string): string {
  if (raw.length < 32) {
    fail(`JWT_SECRET minimal 32 karakter (saat ini: ${raw.length}).`);
  }
  return raw;
}

function parseCorsOrigins(raw: string): string[] {
  const list = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (list.length === 0) {
    fail('CORS_ORIGINS minimal berisi satu origin.');
  }
  return list;
}

function parseShutdownTimeout(raw: string): number {
  const val = Number(raw);
  if (!Number.isInteger(val) || val < 1000 || val > 60000) {
    fail(`SHUTDOWN_TIMEOUT_MS harus bilangan bulat 1000-60000 (diterima: "${raw}").`);
  }
  return val;
}

const nodeEnv = parseNodeEnv(getRequired('NODE_ENV'));
const databaseUrl = getRequired('DATABASE_URL');
const port = parsePort(getRequired('PORT'));
const jwtSecret = parseJwtSecret(getRequired('JWT_SECRET'));
const jwtExpiresIn = getRequired('JWT_EXPIRES_IN');
const corsOrigins = parseCorsOrigins(getRequired('CORS_ORIGINS'));
const shutdownTimeoutMs = parseShutdownTimeout(getRequired('SHUTDOWN_TIMEOUT_MS'));

export const env = Object.freeze({
  NODE_ENV: nodeEnv,
  DATABASE_URL: databaseUrl,
  PORT: port,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: jwtExpiresIn,
  CORS_ORIGINS: corsOrigins,
  SHUTDOWN_TIMEOUT_MS: shutdownTimeoutMs,
});