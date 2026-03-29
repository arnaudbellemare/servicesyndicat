import { COL_GRIEVANCES, COL_REQUESTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Database, Grievance } from "../types/supabase";

type Request = Database["public"]["Tables"]["requests"]["Row"];

export interface NotificationResult {
  grievance: Grievance | null;
  warning?: string;
}

export interface RequestNotificationResult {
  request: Request | null;
  warning?: string;
}

interface NotifyPayload {
  requestId: string;
  assignedTo: string;
  scheduledAt: string;
}

export async function sendRequestNotificationAndUpdate(
  payload: NotifyPayload
): Promise<RequestNotificationResult> {
  const updatePayload = {
    assigned_to: payload.assignedTo,
    status: "assigned" as const,
    updated_at: new Date().toISOString()
  };

  if (!isSupabaseConfigured) {
    // Demo mode: return mock success
    return {
      request: {
        id: payload.requestId,
        building_id: "bld-001",
        unit_id: "unit-001",
        submitted_by_co_owner_id: null,
        submitted_by_tenant_id: null,
        subject: "Maintenance request",
        description: "",
        internal_notes: null,
        category: "maintenance",
        priority: "medium",
        status: "assigned",
        assigned_to: payload.assignedTo,
        target_resolution_date: null,
        actual_resolution_date: null,
        resolution_summary: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } as Request
    };
  }

  // Call the edge function for atomic update + notification
  try {
    const { data, error } = await supabase.functions.invoke<{
      request: Request;
      emailSent: boolean;
      warning?: string;
    }>("send-notification", {
      body: {
        type: "request_assigned",
        requestId: payload.requestId,
        assignedTo: payload.assignedTo,
        scheduledAt: payload.scheduledAt
      }
    });

    if (error) {
      throw error;
    }

    if (!data?.emailSent) {
      return {
        request: data?.request ?? null,
        warning: data?.warning ?? "Request updated but email notification failed"
      };
    }

    return { request: data.request };
  } catch {
    // If edge function fails, try local update only
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: updatedRequest, error: updateError } = await (supabase as any)
      .from("requests")
      .update(updatePayload)
      .eq("id", payload.requestId)
      .select(COL_REQUESTS)
      .single();

    if (updateError) {
      throw updateError;
    }

    return {
      request: updatedRequest as Request,
      warning: "Request updated but notification service unavailable"
    };
  }
}

interface GrievanceNotifyPayload {
  grievanceId: string;
  stewardName: string;
  scheduledAt: string;
}

export async function sendGrievanceNotificationAndUpdate(
  payload: GrievanceNotifyPayload
): Promise<NotificationResult> {
  const updatePayload = {
    assigned_to: payload.stewardName,
    status: "under_review" as const,
    updated_at: new Date().toISOString()
  };

  if (!isSupabaseConfigured) {
    return {
      grievance: {
        id: payload.grievanceId,
        title: "Demo grievance",
        description: null,
        status: "under_review",
        priority: "medium",
        category: "other",
        member_name: "Demo member",
        member_email: "demo@example.com",
        member_phone: null,
        employer_name: null,
        workplace_location: null,
        resolution_date: null,
        created_by: null,
        assigned_to: payload.stewardName,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } as Grievance
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke<{
      grievance: Grievance;
      emailSent: boolean;
      warning?: string;
    }>("send-notification", {
      body: {
        type: "grievance_assigned",
        grievanceId: payload.grievanceId,
        stewardName: payload.stewardName,
        scheduledAt: payload.scheduledAt
      }
    });

    if (error) throw error;

    if (!data?.emailSent) {
      return {
        grievance: data?.grievance ?? null,
        warning: data?.warning ?? "Grievance updated but email notification failed"
      };
    }
    return { grievance: data.grievance };
  } catch {
    const { data: updatedGrievance, error: updateError } = await supabase
      .from("grievances")
      .update(updatePayload as never)
      .eq("id", payload.grievanceId)
      .select(COL_GRIEVANCES)
      .single();

    if (updateError) throw updateError;

    return {
      grievance: updatedGrievance as Grievance,
      warning: "Grievance updated but notification service unavailable"
    };
  }
}
