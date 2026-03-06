/**
 * Accept invitation service.
 * Redeems an invite token from ManagerSyndicat to link auth user to co_owners.user_id.
 */

import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export interface AcceptInvitationResult {
  success: boolean;
  error?: "not_authenticated" | "invalid_token" | "already_accepted" | "expired" | "email_mismatch" | "co_owner_not_found";
}

export async function acceptInvitation(
  token: string,
  email: string
): Promise<AcceptInvitationResult> {
  if (!isSupabaseConfigured) {
    return { success: false, error: "not_authenticated" };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- RPC not in generated types
  const { data, error } = await (supabase as any).rpc("accept_invitation", {
    p_token: token,
    p_email: email.trim(),
  });

  if (error) {
    console.error("[acceptInvitation]", error);
    return { success: false, error: "invalid_token" };
  }

  const result = data as { success?: boolean; error?: string } | null;
  if (!result) return { success: false, error: "invalid_token" };
  if (!result.success && result.error) {
    return {
      success: false,
      error: result.error as AcceptInvitationResult["error"],
    };
  }
  return { success: true };
}
