// JWT storage. sessionStorage is used (not localStorage): the token is cleared
// when the tab closes and is not shared across tabs. It is never written to
// the console or the URL. (A httpOnly cookie set by the backend would be safer
// against XSS, but needs backend support.)
const TOKEN_KEY = "jwt";
const USER_KEY = "username";

export const saveSession = (token: string, username: string): void => {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, username);
};

export const getToken = (): string | null => sessionStorage.getItem(TOKEN_KEY);

export const getStoredUsername = (): string =>
  getToken() ? sessionStorage.getItem(USER_KEY) ?? "" : "";

export const clearSession = (): void => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem("jwt"); // remove any token left by older versions
};
