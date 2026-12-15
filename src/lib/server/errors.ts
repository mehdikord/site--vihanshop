import "server-only";

/** An expected, user-facing failure. Its message is safe to show in the admin panel. */
export class UserError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserError";
  }
}
