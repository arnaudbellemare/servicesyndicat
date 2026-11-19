import { isSupabaseConfigured } from "./supabaseClient";

export function requireLiveData(context: string): never {
  if (!isSupabaseConfigured) {
    throw new Error(`${context} requires live Supabase data. Demo fixtures are disabled for this flow.`);
  }
  throw new Error(`${context} live-data guard reached unexpectedly.`);
}
