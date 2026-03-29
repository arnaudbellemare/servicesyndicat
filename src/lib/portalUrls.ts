/**
 * Portal base URLs — always from env (no production hostnames in source).
 * USER falls back to the current browser origin when unset (same SPA).
 */

function trimBaseUrl(s: string | undefined): string {
  if (!s?.trim()) return "";
  return s.replace(/\/$/, "");
}

export function getUserPortalUrl(): string {
  const fromEnv =
    trimBaseUrl(import.meta.env.VITE_SERVICE_PORTAL_URL) ||
    trimBaseUrl(import.meta.env.VITE_USER_PORTAL_URL);
  if (fromEnv) return fromEnv;
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/$/, "");
  }
  return "";
}

export function getManagerPortalUrl(): string {
  return trimBaseUrl(import.meta.env.VITE_MANAGER_PORTAL_URL);
}

/** @deprecated Prefer getUserPortalUrl / getManagerPortalUrl; kept for gradual refactors. */
export const PORTAL_URLS = {
  get USER() {
    return getUserPortalUrl();
  },
  get MANAGER() {
    return getManagerPortalUrl();
  },
};
