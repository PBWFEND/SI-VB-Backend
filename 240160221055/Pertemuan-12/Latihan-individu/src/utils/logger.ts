
export type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "accesstoken",
  "refreshtoken",
  "secret",
  "clientsecret",
  "authorization",
  "apikey",
  "creditcard",
  "cookie",
]);

const REDACTED = "[REDACTED]";

function isSensitiveKey(key: string): boolean {
  const normalizedKey = key.toLowerCase().replace(/[-_]/g, "");

  return (
    SENSITIVE_KEYS.has(normalizedKey) ||
    normalizedKey.endsWith("password") ||
    normalizedKey.endsWith("token") ||
    normalizedKey.endsWith("secret")
  );
}

/**
 * Melakukan redaksi rekursif terhadap data sensitif.
 */
export function redactSensitiveData(data: unknown): unknown {
  if (data === null || data === undefined) {
    return data;
  }

  if (typeof data === "string") {
    return data.replace(
      /(password|token|secret|authorization|api[_-]?key)\s*[:=]\s*["']?[^"'\s,}]+/gi,
      "$1=[REDACTED]"
    );
  }

  if (typeof data !== "object") {
    return data;
  }

  if (data instanceof Error) {
    return {
      name: data.name,
      message: redactSensitiveData(data.message),
      stack: redactSensitiveData(data.stack),
    };
  }

  if (Array.isArray(data)) {
    return data.map((item) => redactSensitiveData(item));
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (isSensitiveKey(key)) {
      sanitized[key] = REDACTED;
    } else {
      sanitized[key] = redactSensitiveData(value);
    }
  }

  return sanitized;
}

export class Logger {
  private level: LogLevel;

  constructor(level?: LogLevel) {
    const envLevel = process.env.LOG_LEVEL?.toLowerCase() as LogLevel;

    this.level =
      level ||
      (LOG_LEVEL_PRIORITY[envLevel] !== undefined ? envLevel : "info");
  }

  public setLevel(level: LogLevel) {
    this.level = level;
  }

  public getLevel(): LogLevel {
    return this.level;
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[this.level];
  }

  private print(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>,
    error?: unknown
  ) {
    if (!this.shouldLog(level)) {
      return;
    }

    const logEntry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
      message: redactSensitiveData(message),
    };

    if (context && Object.keys(context).length > 0) {
      logEntry.context = redactSensitiveData(context);
    }

    if (error !== undefined && error !== null) {
      logEntry.error = redactSensitiveData(error);
    }

    const jsonString = JSON.stringify(logEntry);

    if (level === "error") {
      console.error(jsonString);
    } else if (level === "warn") {
      console.warn(jsonString);
    } else {
      console.log(jsonString);
    }
  }

  public debug(message: string, context?: Record<string, unknown>) {
    this.print("debug", message, context);
  }

  public info(message: string, context?: Record<string, unknown>) {
    this.print("info", message, context);
  }

  public warn(message: string, context?: Record<string, unknown>) {
    this.print("warn", message, context);
  }

  public error(
    message: string,
    context?: Record<string, unknown>,
    error?: unknown
  ) {
    this.print("error", message, context, error);
  }
}

export const logger = new Logger();