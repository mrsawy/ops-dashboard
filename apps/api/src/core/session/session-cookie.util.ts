import { parseCookie } from 'cookie';

export const SESSION_COOKIE = 'ops_session';

export const readSessionCookie = (header: string | undefined): string | undefined =>
  header ? parseCookie(header)[SESSION_COOKIE] : undefined;
