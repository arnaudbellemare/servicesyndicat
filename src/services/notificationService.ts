import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Grievance } from "../types/supabase";

export interface NotificationResult {
  grievance: Grievance | null;
  warning?: string;
}

interface NotifyPayload {
  grievanceId: string;
  stewardName: string;
  scheduledAt: string;
  memberEmail: string;
  memberName: string;
  grievanceType: string;
}

export async function sendGrievanceNotificationAndUpdate(
  payload: NotifyPayload
): Promise<NotificationResult> {
  // Update grievance locally first (optimistic)
  const updatePayload = {
    assigned_to: payload.stewardName,
    status: "under_review" as const,
    updated_at: new Date().toISOString()
  };

  if (!isSupabaseConfigured) {
    // Demo mode: just return mock success
    return {
      grievance: {
        id: payload.grievanceId,
        title: payload.grievanceType,
        description: null,
        status: "under_review",
        priority: "medium",
        category: "other",
        member_name: payload.memberName,
        member_email: payload.memberEmail,
        member_phone: null,
        employer_name: null,
        workplace_location: null,
        resolution_date: null,
        created_by: null,
        assigned_to: payload.stewardName,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    };
  }

  // Call the edge function for atomic update + notification
  try {
    const { data, error } = await supabase.functions.invoke<{
      grievance: Grievance;
      emailSent: boolean;
    }>("send-notification", {
      body: {
        type: "grievance_assigned",
        grievanceId: payload.grievanceId,
        stewardName: payload.stewardName,
        scheduledAt: payload.scheduledAt,
        memberEmail: payload.memberEmail,
        memberName: payload.memberName,
        grievanceType: payload.grievanceType
      }
    });

    if (error) {
      throw error;
    }

    if (!data?.emailSent) {
      return {
        grievance: data?.grievance ?? null,
        warning: "Grievance updated but email notification failed"
      };
    }

    return { grievance: data.grievance };
  } catch (err) {
    // If edge function fails, try local update only
    const { data: updatedGrievance, error: updateError } = await supabase
      .from("grievances")
      .update(updatePayload)
      .eq("id", payload.grievanceId)
      .select("*")
      .single();

    if (updateError) {
      throw updateError;
    }

    return {
      grievance: updatedGrievance as Grievance,
      warning: "Grievance updated but notification service unavailable"
    };
  }
}
