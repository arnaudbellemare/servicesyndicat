import { createClient } from "@supabase/supabase-js";
import type { Database } from "../types/supabase";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const REMEMBER_ME_KEY = "auth-remember-me";

function getAuthStorage(): Storage {
  if (typeof window === "undefined") return localStorage;
  return sessionStorage.getItem(REMEMBER_ME_KEY) === "false" ? sessionStorage : localStorage;
}

/** Call before signIn to control session persistence. When false, session ends on tab close. */
export function setRememberMe(remember: boolean): void {
  if (remember) {
    sessionStorage.removeItem(REMEMBER_ME_KEY);
  } else {
    sessionStorage.setItem(REMEMBER_ME_KEY, "false");
  }
}

export const supabase = createClient<Database>(
  supabaseUrl ?? "https://demo.supabase.co",
  supabaseAnonKey ?? "DEMO_MODE_NO_REAL_KEY",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: {
        getItem: (key) => getAuthStorage().getItem(key),
        setItem: (key, value) => getAuthStorage().setItem(key, value),
        removeItem: (key) => getAuthStorage().removeItem(key)
      }
    }
  }
);
