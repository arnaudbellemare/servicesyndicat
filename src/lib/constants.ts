/**
 * Centralized application constants.
 * All hardcoded values, roles, URLs, timeouts, and magic numbers belong here.
 */

// ── User Roles ─────────────────────────────────
export const ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  ACCOUNTANT: "accountant",
  MAINTENANCE: "maintenance",
  BOARD_MEMBER: "board_member",
  CO_OWNER: "co_owner",
  TENANT: "tenant",
} as const;

export type UserRoleValue = (typeof ROLES)[keyof typeof ROLES];

/** Roles allowed on this (user/client) portal. */
export const USER_PORTAL_ROLES = [
  ROLES.ADMIN,
  ROLES.BOARD_MEMBER,
  ROLES.CO_OWNER,
  ROLES.TENANT,
] as const;

/** Roles that belong exclusively to the manager portal. */
export const MANAGER_ONLY_ROLES = [
  ROLES.MANAGER,
  ROLES.ACCOUNTANT,
  ROLES.MAINTENANCE,
] as const;

/** Roles that can access board-level features. */
export const BOARD_ROLES = [ROLES.ADMIN, ROLES.BOARD_MEMBER] as const;

// ── Portal URLs ────────────────────────────────
export const PORTAL_URLS = {
  USER:
    import.meta.env.VITE_SERVICE_PORTAL_URL ||
    import.meta.env.VITE_USER_PORTAL_URL ||
    (import.meta.env.PROD ? "https://client.nestreva.com" : "http://localhost:5173"),
  MANAGER:
    import.meta.env.VITE_MANAGER_PORTAL_URL ||
    (import.meta.env.PROD ? "https://admin.nestreva.com" : "http://localhost:5175"),
} as const;

// ── Timeouts (ms) ──────────────────────────────
export const TIMEOUTS = {
  /** Delay before redirect after accept-invite success */
  REDIRECT_DELAY: 2000,
  /** Auto-dismiss success banners */
  SUCCESS_DISMISS: 6000,
  /** Auto-dismiss error banners */
  ERROR_DISMISS: 8000,
  /** Short delay for navigation transitions */
  NAVIGATION_DELAY: 400,
} as const;

// ── Animation (ms) ─────────────────────────────
export const ANIMATION = {
  /** Stagger delay between tiles on dashboard */
  TILE_STAGGER: 50,
  /** Bento grid card entrance delays */
  BENTO_DELAYS: [0, 60, 120, 180, 240, 300, 360],
} as const;

// ── Time Constants ─────────────────────────────
export const TIME = {
  MS_PER_DAY: 86_400_000,
} as const;

// ── Request Tabs ───────────────────────────────
export type RequestTab = "list" | "paid" | "unit-work" | "common";

// ── Analytics ──────────────────────────────────
export const TINYBIRD_HOST = "https://api.us-east.tinybird.co";

// ── Limits ─────────────────────────────────────
export const LIMITS = {
  MAX_FOB_QUANTITY: 10,
  /** Max file size for tenant document uploads (100 KB) */
  FILE_SIZE_100KB: 102_400,
} as const;
