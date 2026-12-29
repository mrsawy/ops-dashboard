/** An error the client may see. Everything else becomes a plain 500. */
export class AppError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message: string,
    readonly details?: string[],
  ) {
    super(message);
  }
}
