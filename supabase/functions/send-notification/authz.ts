/**
 * Authorization helpers for notification edge function.
 * Mirrors portal rules: union notifications exclude co_owner/tenant-only sessions.
 */

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ForbiddenError";
  }
}

export function jwtRoles(user: { app_metadata?: Record<string, unknown> }): string[] {
  const raw = user.app_metadata?.roles;
  if (!Array.isArray(raw)) return [];
  return raw.filter((r): r is string => typeof r === "string");
}

export function jwtManagedBuildings(user: { app_metadata?: Record<string, unknown> }): string[] {
  const raw = user.app_metadata?.managed_buildings;
  if (!Array.isArray(raw)) return [];
  return raw.filter((r): r is string => typeof r === "string");
}

/** Same idea as UnionOnlyRoute: co_owner or tenant cannot invoke union grievance notifications. */
export function assertUnionNotificationStaff(user: {
  app_metadata?: Record<string, unknown>;
}): void {
  const roles = jwtRoles(user);
  if (roles.includes("co_owner") || roles.includes("tenant")) {
    throw new ForbiddenError("Not allowed to send union notifications for this account");
  }
  const allowed = ["admin", "board_member", "manager", "accountant", "maintenance"];
  if (!roles.some((r) => allowed.includes(r))) {
    throw new ForbiddenError("Insufficient role for union notifications");
  }
}
