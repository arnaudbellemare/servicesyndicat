/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** Prefer these; vite.config also maps NEXT_PUBLIC_SUPABASE_* from .env at build time. */
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** Production site origin for Supabase redirect URLs (must match dashboard allow list). */
  readonly VITE_PUBLIC_SITE_URL?: string;
  /** Alias for VITE_PUBLIC_SITE_URL (some deploy templates use VITE_SITE_URL). */
  readonly VITE_SITE_URL?: string;
  /** External URL for privacy policy (optional). */
  readonly VITE_LEGAL_PRIVACY_URL?: string;
  /** External URL for terms of use (optional). */
  readonly VITE_LEGAL_TERMS_URL?: string;
  /** mailto: or https support page (optional). */
  readonly VITE_SUPPORT_URL?: string;
  /** Set to "false" to show invite linking as coming soon instead of calling accept_invitation. */
  readonly VITE_INVITE_LINKING_LIVE?: string;
  /** This app (co-owner portal) public URL — optional if users open this app directly. */
  readonly VITE_USER_PORTAL_URL?: string;
  readonly VITE_SERVICE_PORTAL_URL?: string;
  /** ManagerSyndicat (or admin) portal base URL — required for cross-portal links when not on localhost defaults. */
  readonly VITE_MANAGER_PORTAL_URL?: string;
  /** Guest mode when Supabase env is unset (local dev only). */
  readonly VITE_DEMO_GUEST_EMAIL?: string;
  readonly VITE_DEMO_GUEST_PASSWORD?: string;
  readonly VITE_DEMO_GUEST_DISPLAY_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.css" {
  const content: string;
  export default content;
}
