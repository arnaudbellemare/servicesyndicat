/**
 * Guest mode (no Supabase): credentials come only from env — never ship real secrets here.
 */

export type DemoGuestConfig =
  | { ok: true; email: string; password: string; displayName: string }
  | { ok: false };

export function getDemoGuestConfig(): DemoGuestConfig {
  const email = import.meta.env.VITE_DEMO_GUEST_EMAIL?.trim() ?? "";
  const password = import.meta.env.VITE_DEMO_GUEST_PASSWORD ?? "";
  if (!email) {
    return { ok: false };
  }
  const displayName =
    import.meta.env.VITE_DEMO_GUEST_DISPLAY_NAME?.trim() || "Demo User";
  return { ok: true, email, password, displayName };
}
