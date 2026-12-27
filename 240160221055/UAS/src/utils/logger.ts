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
  "refreshtoken",
  "secret",
  "authorization",
  "apikey",
  "creditcard",
]);

/**
 * Melakukan redaksi rekursif terhadap field-field sensitif pada konteks log.
 */
export function redactSensitiveData(data: unknown): unknown {
  if (data === null || data === undefined) {
    return data;
  }

  if (typeof data !== "object") {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map((item) => redactSensitiveData(item));
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const normalizedKey = key.toLowerCase();
    if (SENSITIVE_KEYS.has(normalizedKey)) {
      sanitized[key] = "[REDACTED]";
    } else if (typeof value === "object" && value !== null) {
      sanitized[key] = redactSensitiveData(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

export class Logger {
  private level: LogLevel;

  constructor(level?: LogLevel) {
    const envLevel = (process.env.LOG_LEVEL?.toLowerCase() as LogLevel) || "info";
    this.level = level || (LOG_LEVEL_PRIORITY[envLevel] !== undefined ? envLevel : "info");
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

  private print(level: LogLevel, message: string, context?: Record<string, unknown>, error?: unknown) {
    if (!this.shouldLog(level)) {
      return;
    }

    const logEntry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
      message: redactSensitiveData(message) as string,
    };

    if (context && Object.keys(context).length > 0) {
      logEntry.context = redactSensitiveData(context);
    }

    if (error) {
      if (error instanceof Error) {
        logEntry.error = {
          name: error.name,
          message: error.message,
          stack: error.stack,
        };
      } else {
        logEntry.error = error;
      }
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

  public error(message: string, context?: Record<string, unknown>, error?: unknown) {
    this.print("error", message, context, error);
  }
}

export const logger = new Logger();
