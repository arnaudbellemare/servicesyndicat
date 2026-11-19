import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { Tenant, Inserts, Updates } from "../types/supabase";

const TENANT_COLUMNS = [
  "id",
  "unit_id",
  "user_id",
  "first_name",
  "last_name",
  "email",
  "phone",
  "lease_start",
  "lease_end",
  "is_active",
  "created_at",
  "updated_at"
].join(", ");

export async function listTenantsByUnits(unitIds: string[]): Promise<Tenant[]> {
  if (!unitIds.length) return [];

  if (!isSupabaseConfigured) {
    requireLiveData("Tenant listing");
  }

  const { data, error } = await supabase
    .from("tenants")
    .select(TENANT_COLUMNS)
    .in("unit_id", unitIds)
    .order("last_name", { ascending: true });

  if (error) throw error;
  return (data ?? []) as Tenant[];
}

export async function getTenant(id: string): Promise<Tenant | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Tenant lookup");
  }

  const { data, error } = await supabase
    .from("tenants")
    .select(TENANT_COLUMNS)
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
    requireLiveData("Tenant update");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenants")
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select(TENANT_COLUMNS)
    .single();

  if (error) throw error;
  return data as Tenant;
}

export async function createTenant(
  payload: Omit<Inserts<"tenants">, "id" | "created_at" | "updated_at">
): Promise<Tenant> {
  if (!isSupabaseConfigured) {
    requireLiveData("Tenant creation");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenants")
    .insert(payload)
    .select(TENANT_COLUMNS)
    .single();

  if (error) throw error;
  return data as Tenant;
}

export async function deleteTenant(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    requireLiveData("Tenant deletion");
  }

  const { error } = await supabase.from("tenants").delete().eq("id", id);
  if (error) throw error;
}
