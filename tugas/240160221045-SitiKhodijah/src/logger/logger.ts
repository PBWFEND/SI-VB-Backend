type LogLevel = "debug" | "info" | "warn" | "error";

const levels: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const sensitiveKeys = [
  "password",
  "passwordhash",
  "token",
  "accesstoken",
  "refreshtoken",
  "secret",
  "authorization",
];

function redact(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redact);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        sensitiveKeys.includes(key.toLowerCase())
          ? "[REDACTED]"
          : redact(item),
      ])
    );
  }

  return value;
}

function getCurrentLevel(): LogLevel {
  const configured = (process.env.LOG_LEVEL || "info").toLowerCase();

  if (configured in levels) {
    return configured as LogLevel;
  }

  return "info";
}

function writeLog(
  level: LogLevel,
  message: string,
  context: Record<string, unknown> = {}
) {
  if (levels[level] < levels[getCurrentLevel()]) {
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...redact(context) as Record<string, unknown>,
  };

  const output = JSON.stringify(entry);

  if (level === "error") {
    console.error(output);
  } else if (level === "warn") {
    console.warn(output);
  } else {
    console.log(output);
  }
}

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
