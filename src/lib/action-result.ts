/** Uniform result type returned by every Server Action (safe to send to the client). */
export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string; errors?: Record<string, string>; data?: T };
