/** The browser talks to NestJS directly, for REST and for the live socket. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
