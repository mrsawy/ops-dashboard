/** Clients branch on these codes, never on the message. */
export enum ErrorCode {
  ValidationFailed = 'VALIDATION_FAILED',
  InvalidCredentials = 'INVALID_CREDENTIALS',
  Unauthenticated = 'UNAUTHENTICATED',
  Forbidden = 'FORBIDDEN',
  CsrfRejected = 'CSRF_REJECTED',
  NotFound = 'NOT_FOUND',
  RequestNotFound = 'REQUEST_NOT_FOUND',
  RequestNotPending = 'REQUEST_NOT_PENDING',
  Internal = 'INTERNAL_ERROR',
}
