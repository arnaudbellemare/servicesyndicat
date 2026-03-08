/**
 * Resolves auth.users.id to co_owners.id or tenants.id for request submission.
 * The requests table expects submitted_by_co_owner_id (co_owners.id) and
 * submitted_by_tenant_id (tenants.id), NOT auth.users.id.
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export interface SubmitterIds {
  coOwnerId: string | null;
  tenantId: string | null;
}

/**
 * Resolves the correct submitter IDs for creating a request.
 * - For owned units: returns co_owner.id (user is co-owner)
 * - For rented units: returns tenant.id (user is tenant)
 * - For common area requests (unitId null): uses primaryUnitId to determine context
 */
export async function resolveSubmitterIds(
  authUserId: string,
  unitId: string | null,
  ownedUnitIds: string[],
  rentedUnitIds: string[]
): Promise<SubmitterIds> {
  if (!isSupabaseConfigured) {
    // Demo: return placeholder IDs compatible with demo data
    const hasOwned = ownedUnitIds.length > 0;
    const hasRented = rentedUnitIds.length > 0;
    if (unitId) {
      if (ownedUnitIds.includes(unitId)) return { coOwnerId: "co-owner-001", tenantId: null };
      if (rentedUnitIds.includes(unitId)) return { coOwnerId: null, tenantId: "tenant-001" };
    }
    // Common area or fallback: prefer co-owner if they own any unit
    return hasOwned ? { coOwnerId: "co-owner-001", tenantId: null } : { coOwnerId: null, tenantId: hasRented ? "tenant-001" : null };
  }

  const resolved: SubmitterIds = { coOwnerId: null, tenantId: null };

  // Determine which unit to use for resolution (for common area, use first owned then first rented)
  const targetUnitId = unitId ?? ownedUnitIds[0] ?? rentedUnitIds[0];
  if (!targetUnitId) return resolved;

  const isOwned = ownedUnitIds.includes(targetUnitId);
  const isRented = rentedUnitIds.includes(targetUnitId);

  if (isOwned) {
    const { data } = await supabase
      .from("co_owners")
      .select("id")
      .eq("unit_id", targetUnitId)
      .eq("user_id", authUserId)
      .maybeSingle();
    if (data) resolved.coOwnerId = (data as { id: string }).id;
  }

  if (isRented && !resolved.coOwnerId) {
    const { data } = await supabase
      .from("tenants")
      .select("id")
      .eq("unit_id", targetUnitId)
      .eq("user_id", authUserId)
      .maybeSingle();
    if (data) resolved.tenantId = (data as { id: string }).id;
  }

  return resolved;
}
