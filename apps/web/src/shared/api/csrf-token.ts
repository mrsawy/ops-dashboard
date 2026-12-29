/** Kept in memory only. It comes with the session and goes back in a header with every change. */
let token: string | undefined;

export const getCsrfToken = () => token;
export const setCsrfToken = (next: string | undefined) => {
  token = next;
};
