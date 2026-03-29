import { COL_TENANTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Tenant, Inserts, Updates } from "../types/supabase";

const demoTenants: Tenant[] = [
  {
    id: "tenant-001",
    unit_id: "unit-001",
    first_name: "Marie",
    last_name: "Dubois",
    email: "marie.dubois@example.com",
    phone: "514-555-1234",
    lease_start: "2025-06-01",
    lease_end: "2026-05-31",
    is_active: true,
    created_at: "2025-05-15T10:00:00-04:00",
    updated_at: "2025-12-01T09:00:00-05:00"
  }
];

export async function listTenantsByUnits(unitIds: string[]): Promise<Tenant[]> {
  if (!unitIds.length) return [];

  if (!isSupabaseConfigured) {
    return demoTenants.filter((t) => unitIds.includes(t.unit_id));
  }

  const { data, error } = await supabase
    .from("tenants")
    .select(COL_TENANTS)
    .in("unit_id", unitIds)
    .order("last_name", { ascending: true });

  if (error) throw error;
  return (data ?? []) as Tenant[];
}

export async function getTenant(id: string): Promise<Tenant | null> {
  if (!isSupabaseConfigured) {
    return demoTenants.find((t) => t.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("tenants")
    .select(COL_TENANTS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as Tenant | null;
}

export async function updateTenant(
  id: string,
  patch: Updates<"tenants">
): Promise<Tenant> {
  if (!isSupabaseConfigured) {
    const idx = demoTenants.findIndex((t) => t.id === id);
    if (idx < 0) throw new Error("Tenant not found");
    const updated: Tenant = {
      ...demoTenants[idx],
      ...patch,
      updated_at: new Date().toISOString()
    };
    demoTenants[idx] = updated;
    return updated;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenants")
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select(COL_TENANTS)
    .single();

  if (error) throw error;
  return data as Tenant;
}

export async function createTenant(
  payload: Omit<Inserts<"tenants">, "id" | "created_at" | "updated_at">
): Promise<Tenant> {
  if (!isSupabaseConfigured) {
    const newTenant: Tenant = {
      ...payload,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      is_active: payload.is_active ?? true,
      id: `tenant-demo-${crypto.randomUUID().slice(0, 8)}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoTenants.push(newTenant);
    return newTenant;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenants")
    .insert(payload)
    .select(COL_TENANTS)
    .single();

  if (error) throw error;
  return data as Tenant;
}

export async function deleteTenant(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const idx = demoTenants.findIndex((t) => t.id === id);
    if (idx >= 0) demoTenants.splice(idx, 1);
    return;
  }

  const { error } = await supabase.from("tenants").delete().eq("id", id);
  if (error) throw error;
}
