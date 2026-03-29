/**
 * Base URL for Supabase auth redirects (password recovery, OAuth, email confirm).
 * Set VITE_PUBLIC_SITE_URL or VITE_SITE_URL to match the Supabase Auth Site URL / redirect allow list.
 */
export function getAuthSiteUrl(): string {
  const fromEnv =
    import.meta.env.VITE_PUBLIC_SITE_URL?.trim() ||
    import.meta.env.VITE_SITE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "";
}
