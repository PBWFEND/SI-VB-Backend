type LogLevel = "debug" | "info" | "warn" | "error";

const levels: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const configuredLevel = (process.env.LOG_LEVEL || "info") as LogLevel;

const currentLevel =
  levels[configuredLevel] !== undefined
    ? levels[configuredLevel]
    : levels.info;

const sensitiveKeys = [
  "password",
  "passwordHash",
  "token",
  "secret",
  "authorization",
  "cookie",
  "apiKey",
];

const redactSensitiveData = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item));
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        sensitiveKeys.some(
          (sensitive) => sensitive.toLowerCase() === key.toLowerCase(),
        )
          ? "[REDACTED]"
          : redactSensitiveData(item),
      ]),
    );
  }

  return value;
};

const writeLog = (
  level: LogLevel,
  message: string,
  context?: Record<string, unknown>,
) => {
  if (levels[level] < currentLevel) return;

  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      level,
      message,
      context: context ? redactSensitiveData(context) : undefined,
    }),
  );
};

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) =>
    writeLog("debug", message, context),

  info: (message: string, context?: Record<string, unknown>) =>
    writeLog("info", message, context),

  warn: (message: string, context?: Record<string, unknown>) =>
    writeLog("warn", message, context),

  error: (message: string, context?: Record<string, unknown>) =>
    writeLog("error", message, context),
};