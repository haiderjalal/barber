/**
 * Structured server logger. Never pass customer personal data (names, phone numbers)
 * or credentials as context.
 */
type LogContext = Record<string, string | number | boolean | null>;

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const logger = {
  info(message: string, context: LogContext = {}): void {
    console.info(JSON.stringify({ level: "info", message, ...context, time: new Date().toISOString() }));
  },
  error(message: string, error: unknown, context: LogContext = {}): void {
    console.error(
      JSON.stringify({
        level: "error",
        message,
        ...context,
        detail: describeError(error),
        time: new Date().toISOString(),
      }),
    );
  },
};
