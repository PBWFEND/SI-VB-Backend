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

const redactSensitiveData = (
  context: Record<string, unknown>,
): Record<string, unknown> => {
  const sensitiveKeys = ["password", "passwordHash", "token", "secret"];

  return Object.fromEntries(
    Object.entries(context).map(([key, value]) => [
      key,
      sensitiveKeys.some((sensitive) => sensitive.toLowerCase() === key.toLowerCase())
        ? "[REDACTED]"
        : value,
    ]),
  );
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