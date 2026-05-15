const TOKEN_KEY = 'auth_token';

export function setToken(t) {
  localStorage.setItem(TOKEN_KEY, t);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Minimal JWT decode (no libraries)
export function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const p = decodeJwt(token);
  if (!p || !p.exp) return false; // if missing, don't block
  const nowSec = Math.floor(Date.now() / 1000);
  return p.exp <= nowSec;
}
