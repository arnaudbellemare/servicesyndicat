/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** Production site origin for Supabase redirect URLs (must match dashboard allow list). */
  readonly VITE_PUBLIC_SITE_URL?: string;
  /** Set to "false" to show invite linking as coming soon instead of calling accept_invitation. */
  readonly VITE_INVITE_LINKING_LIVE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.css" {
  const content: string;
  export default content;
}
