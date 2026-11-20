import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { useCurrentUser } from "./hooks";
import type { UserRole } from "../types/supabase";

interface UserRoleState {
  role: UserRole | null;
  isLoading: boolean;
}

const defaultRole: UserRole = "co_owner";

export function useUserRole(): UserRoleState {
  const user = useCurrentUser();
  const [state, setState] = useState<UserRoleState>({
    role: null,
    isLoading: true
  });

  useEffect(() => {
    if (!user) {
      setState({ role: null, isLoading: false });
      return;
    }

    if (!isSupabaseConfigured) {
      setState({ role: defaultRole, isLoading: false });
      return;
    }

    let cancelled = false;

    void supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (cancelled) return;
        setState({
          role: (data?.role as UserRole) ?? defaultRole,
          isLoading: false
        });
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  return state;
}

export function isAdminRole(role: UserRole | null): boolean {
  return role === "admin";
}

export function isBoardRole(role: UserRole | null): boolean {
  return role === "admin" || role === "board_member";
}

export function isManagerRole(role: UserRole | null): boolean {
  return role === "admin" || role === "manager";
}

export function isOwnerRole(role: UserRole | null): boolean {
  return role === "admin" || role === "board_member" || role === "co_owner";
}
