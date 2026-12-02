const USER_FACING = Symbol.for("careeros.UserFacingError");

/**
 * An error whose message is safe to show to the user (e.g. "GitHub user not
 * found"). withApi returns it with its HTTP status instead of a generic 500.
 */
export class UserFacingError extends Error {
  readonly status: number;
  readonly [USER_FACING] = true;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "UserFacingError";
    this.status = status;
  }
}

/**
 * Brand check that also works when the class is loaded twice (separate
 * server bundles), where `instanceof` would fail.
 */
export function isUserFacingError(err: unknown): err is UserFacingError {
  return typeof err === "object" && err !== null && USER_FACING in err;
}
