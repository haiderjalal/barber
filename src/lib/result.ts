export type Result<T> = { success: true; data: T } | { success: false; message: string };

export function ok<T>(data: T): Result<T> {
  return { success: true, data };
}

export function fail(message: string): Result<never> {
  return { success: false, message };
}

/** Standard JSON envelope returned by route handlers. */
export type ApiResponse<T> = Result<T>;
