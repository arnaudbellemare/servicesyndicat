/**
 * Cross-Portal Notifications Service (User Portal)
 *
 * Consumes notifications sent by ManagerSyndicat (condo fees, penalties,
 * announcements, request updates, etc.)
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

export type CrossPortalNotification = {
  id: string;
  type: string;
  sourcePortal: "manager" | "service";
  targetUserId?: string | null;
  targetBuildingId?: string | null;
  targetUnitId?: string | null;
  title: string;
  message: string | null;
  data: Record<string, unknown>;
  actionUrl?: string | null;
  priority: "low" | "normal" | "high" | "urgent";
  createdAt: string;
  readAt?: string | null;
};

export async function getUnreadNotifications(
  userId: string,
  buildingId?: string
): Promise<CrossPortalNotification[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing unread notifications");
  }

  let query = supabase
    .from("cross_portal_notifications")
    .select("*")
    .is("read_at", null)
    .order("created_at", { ascending: false });

  if (buildingId) {
    query = query.or(
      `target_user_id.eq.${userId},target_building_id.eq.${buildingId}`
    );
  } else {
    query = query.eq("target_user_id", userId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    type: String(row.type),
    sourcePortal: row.source_portal as "manager" | "service",
    targetUserId: row.target_user_id as string | null,
    targetBuildingId: row.target_building_id as string | null,
    targetUnitId: row.target_unit_id as string | null,
    title: String(row.title),
    message: row.message as string | null,
    data: (row.data as Record<string, unknown>) ?? {},
    actionUrl: row.action_url as string | null,
    priority: (row.priority as CrossPortalNotification["priority"]) ?? "normal",
    createdAt: String(row.created_at),
    readAt: row.read_at as string | null
  })) as CrossPortalNotification[];
}

export async function markNotificationAsRead(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    requireLiveData("Marking a notification as read");
  }

  await supabase
    .from("cross_portal_notifications")
    .update({ read_at: new Date().toISOString() } as never)
    .eq("id", id);
}

export interface CreateManagerNotificationPayload {
  type: string;
  targetBuildingId: string;
  targetUnitId?: string | null;
  title: string;
  message?: string | null;
  data?: Record<string, unknown>;
  actionUrl?: string | null;
  priority?: "low" | "normal" | "high" | "urgent";
}

export async function createManagerNotification(
  payload: CreateManagerNotificationPayload
): Promise<void> {
  if (!isSupabaseConfigured) {
    requireLiveData("Creating a manager notification");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("cross_portal_notifications")
    .insert({
      type: payload.type,
      source_portal: "service",
      target_building_id: payload.targetBuildingId,
      target_unit_id: payload.targetUnitId ?? null,
      title: payload.title,
      message: payload.message ?? null,
      data: payload.data ?? {},
      action_url: payload.actionUrl ?? null,
      priority: payload.priority ?? "normal"
    });

  if (error) throw new Error(error.message);
}

function mapPayloadToNotification(row: Record<string, unknown>): CrossPortalNotification {
  return {
    id: row.id as string,
    type: row.type as string,
    sourcePortal: row.source_portal as "manager" | "service",
    targetUserId: row.target_user_id as string | null,
    targetBuildingId: row.target_building_id as string | null,
    targetUnitId: row.target_unit_id as string | null,
    title: row.title as string,
    message: row.message as string | null,
    data: (row.data as Record<string, unknown>) ?? {},
    actionUrl: row.action_url as string | null,
    priority: (row.priority as CrossPortalNotification["priority"]) ?? "normal",
    createdAt: row.created_at as string,
    readAt: row.read_at as string | null
  };
}

/**
 * Subscribe to cross-portal notifications. Uses dual subscriptions when both
 * userId and buildingId are available for full coverage (user-targeted +
 * building-targeted notifications).
 */
export function subscribeToNotifications(
  userId: string,
  buildingId: string | undefined,
  onNotification: (n: CrossPortalNotification) => void
): () => void {
  if (!isSupabaseConfigured) return () => {};

  const handlePayload = (payload: { new: Record<string, unknown> }) => {
    onNotification(mapPayloadToNotification(payload.new));
  };

  const channels: ReturnType<typeof supabase.channel>[] = [];

  // Always subscribe to user-targeted notifications (fees, payments, requests)
  channels.push(
    supabase
      .channel(`notifications:user:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "cross_portal_notifications",
          filter: `target_user_id=eq.${userId}`
        },
        handlePayload
      )
      .subscribe()
  );

  // Also subscribe to building-targeted when available (announcements, etc.)
  if (buildingId) {
    channels.push(
      supabase
        .channel(`notifications:building:${userId}:${buildingId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "cross_portal_notifications",
            filter: `target_building_id=eq.${buildingId}`
          },
          handlePayload
        )
        .subscribe()
    );
  }

  return () => {
    channels.forEach((ch) => supabase.removeChannel(ch));
  };
}
