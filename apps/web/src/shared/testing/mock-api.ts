import { setupServer } from 'msw/node';

/** Answers in place of the API. Each test registers the routes it needs. */
export const mockApi = setupServer();
export const API = 'http://localhost:3000';
