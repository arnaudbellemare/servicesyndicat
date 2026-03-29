/**
 * Cross-Portal Notifications Service (User Portal)
 *
 * Consumes notifications sent by ManagerSyndicat (condo fees, penalties,
 * announcements, request updates, etc.)
 */

import { COL_CROSS_PORTAL_NOTIFICATIONS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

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

let demoNotifications: CrossPortalNotification[] = [
  // ── Condo fees & payments ──────────────────────────────────────────
  {
    id: "demo-notif-fee",
    type: "condo_fee_generated",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Nouvelle cotisation de condo",
    message: "Votre frais de condo de 435$ pour mars/2026 est maintenant disponible.",
    data: { condoFeeId: "fee-003", amount: 435 },
    actionUrl: "/fees/fee-003",
    priority: "normal",
    createdAt: new Date().toISOString(),
    readAt: null
  },
  {
    id: "demo-notif-penalty",
    type: "penalty_added",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    targetUnitId: "unit-001",
    title: "Pénalité appliquée à votre cotisation",
    message: "Une pénalité de 28,50 $ (frais de retard) a été appliquée à votre cotisation de juin 2026.",
    data: { condoFeeId: "fee-006", amount: 28.5, penaltyType: "late_fee", period: "2026-06" },
    actionUrl: "/fees/fee-006",
    priority: "high",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    readAt: null
  },
  {
    id: "demo-notif-payment-received",
    type: "payment_received",
    sourcePortal: "service",
    targetUserId: "demo-user-id",
    title: "Paiement reçu",
    message: "Votre paiement de 435,00 $ a été reçu et est en cours de traitement.",
    data: { paymentId: "pay-001", condoFeeId: "fee-003", amount: 435, method: "online" },
    actionUrl: "/fees/fee-003",
    priority: "normal",
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    readAt: "read" // already read
  },
  {
    id: "demo-notif-payment-confirmed",
    type: "payment_confirmed",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Paiement confirmé",
    message: "Votre paiement de 435,00 $ a été confirmé et enregistré. Merci!",
    data: { paymentId: "pay-001", amount: 435, reference: "REF-2026-0042" },
    actionUrl: "/fees/fee-003",
    priority: "normal",
    createdAt: new Date(Date.now() - 900000).toISOString(),
    readAt: "read"
  },
  {
    id: "demo-notif-chargeback",
    type: "chargeback_added",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    targetUnitId: "unit-001",
    title: "Nouvelle charge assignée à votre unité",
    message: "Une charge de 175,00 $ a été assignée à votre unité : « Réparation plomberie – fournisseur ABC ».",
    data: { unitChargeId: "charge-001", amount: 175, description: "Réparation plomberie – fournisseur ABC", dueDate: "2026-04-01" },
    actionUrl: "/fees/charges/charge-001",
    priority: "high",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    readAt: null
  },

  // ── Tenant incidents ───────────────────────────────────────────────
  {
    id: "demo-notif-tenant-issue",
    type: "tenant_issue_added",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    targetUnitId: "unit-001",
    title: "Incident signalé – Votre unité",
    message: "Un incident ou une plainte a été enregistré en lien avec votre unité ou locataire.",
    data: { requestId: "req-001", unitId: "unit-001", tenantId: null },
    actionUrl: "/requests/req-001",
    priority: "high",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    readAt: null
  },

  // ── Requests & work orders ─────────────────────────────────────────
  {
    id: "demo-notif-request-created",
    type: "request_created",
    sourcePortal: "service",
    targetUserId: "demo-user-id",
    title: "Demande soumise",
    message: "Votre demande « Fuite sous l'évier » a été soumise avec succès.",
    data: { requestId: "REQ-2026-001", subject: "Fuite sous l'évier" },
    actionUrl: "/requests/REQ-2026-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    readAt: "read"
  },
  {
    id: "demo-notif-request-assigned",
    type: "request_assigned",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Demande assignée",
    message: "Votre demande « Fuite sous l'évier » a été assignée et est en traitement.",
    data: { requestId: "REQ-2026-001", workOrderId: "wo-001", subject: "Fuite sous l'évier", status: "assigned" },
    actionUrl: "/work-orders/wo-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    readAt: null
  },
  {
    id: "demo-notif-request-updated",
    type: "request_updated",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Mise à jour de votre demande",
    message: "Votre demande « Fuite sous l'évier » a été mise à jour : en cours.",
    data: { requestId: "REQ-2026-001", subject: "Fuite sous l'évier", newStatus: "in_progress" },
    actionUrl: "/requests/REQ-2026-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    readAt: "read"
  },
  {
    id: "demo-notif-request-completed",
    type: "request_completed",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Demande résolue",
    message: "Votre demande « Fuite sous l'évier » a été résolue.",
    data: { requestId: "REQ-2026-001", subject: "Fuite sous l'évier" },
    actionUrl: "/requests/REQ-2026-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    readAt: "read"
  },
  {
    id: "demo-notif-wo-created",
    type: "work_order_created",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Bon de travail créé",
    message: "Un bon de travail « Réparation fuite - Unité 302 » a été créé pour votre demande.",
    data: { workOrderId: "wo-001", requestId: "REQ-2026-001", title: "Réparation fuite - Unité 302", estimatedCost: 350 },
    actionUrl: "/work-orders/wo-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    readAt: "read"
  },
  {
    id: "demo-notif-wo-completed",
    type: "work_order_completed",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Travaux terminés",
    message: "Les travaux « Réparation fuite - Unité 302 » sont terminés.",
    data: { workOrderId: "wo-001", requestId: "REQ-2026-001", title: "Réparation fuite - Unité 302", actualCost: 320 },
    actionUrl: "/work-orders/wo-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    readAt: null
  },

  // ── Documents ──────────────────────────────────────────────────────
  {
    id: "demo-notif-doc-req",
    type: "document_required",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    targetUnitId: "unit-001",
    title: "Document requis – Preuve d'assurance",
    message: "Veuillez fournir la preuve d'assurance de votre locataire pour l'unité 101.",
    data: { unitId: "unit-001", documentType: "insurance_proof", requiredAt: "2026-03-15" },
    actionUrl: "/locataire",
    priority: "high",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    readAt: null
  },
  {
    id: "demo-notif-doc-shared",
    type: "document_shared",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    title: "Nouveau document partagé",
    message: "Le document « Règlement d'immeuble 2026 » a été partagé avec vous.",
    data: { documentId: "doc-001", title: "Règlement d'immeuble 2026", category: "by_law" },
    actionUrl: "/documents/doc-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    readAt: "read"
  },
  {
    id: "demo-notif-doc-uploaded",
    type: "document_uploaded",
    sourcePortal: "manager",
    targetBuildingId: "building-001",
    title: "Nouveau document téléversé",
    message: "Le document « Procès-verbal AG 2026 » a été téléversé.",
    data: { documentId: "doc-002", title: "Procès-verbal AG 2026", category: "minutes" },
    actionUrl: "/documents/doc-002",
    priority: "normal",
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    readAt: "read"
  },

  // ── Meetings ───────────────────────────────────────────────────────
  {
    id: "demo-notif-meeting-scheduled",
    type: "meeting_scheduled",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    targetBuildingId: "building-001",
    title: "Assemblée générale annuelle prévue",
    message: "L'assemblée générale annuelle est prévue le 15 avril 2026.",
    data: { meetingId: "meeting-001", type: "annual_general", date: "2026-04-15", location: "Salle communautaire" },
    actionUrl: "/meetings/meeting-001?action=rsvp",
    priority: "high",
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    readAt: null
  },
  {
    id: "demo-notif-meeting-reminder",
    type: "meeting_reminder",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    targetBuildingId: "building-001",
    title: "Rappel : Assemblée générale demain",
    message: "Rappel : L'assemblée générale annuelle a lieu demain le 15 avril 2026.",
    data: { meetingId: "meeting-001", type: "annual_general", date: "2026-04-15", location: "Salle communautaire" },
    actionUrl: "/meetings/meeting-001?action=rsvp",
    priority: "high",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    readAt: null
  },
  {
    id: "demo-notif-meeting-minutes",
    type: "meeting_minutes_posted",
    sourcePortal: "manager",
    targetUserId: "demo-user-id",
    targetBuildingId: "building-001",
    title: "Procès-verbal disponible",
    message: "Le procès-verbal de l'assemblée du 15 avril 2026 est maintenant disponible.",
    data: { meetingId: "meeting-001", meetingDate: "2026-04-15" },
    actionUrl: "/meetings/meeting-001",
    priority: "normal",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    readAt: "read"
  },

  // ── Announcements ──────────────────────────────────────────────────
  {
    id: "demo-notif-announcement",
    type: "announcement_posted",
    sourcePortal: "manager",
    targetBuildingId: "building-001",
    title: "Travaux d'entretien - 10 au 12 mars",
    message: "Interruption possible de l'eau chaude pour entretien de la tuyauterie.",
    data: { announcementId: "ann-001" },
    actionUrl: "/announcements/ann-001",
    priority: "high",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    readAt: null
  }
];

export async function getUnreadNotifications(
  userId: string,
  buildingId?: string
): Promise<CrossPortalNotification[]> {
  if (!isSupabaseConfigured) {
    return demoNotifications.filter(
      (n) => !n.readAt && (n.targetUserId === userId || n.targetBuildingId === buildingId)
    );
  }

  let query = supabase
    .from("cross_portal_notifications")
    .select(COL_CROSS_PORTAL_NOTIFICATIONS)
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
    const n = demoNotifications.find((x) => x.id === id);
    if (n) n.readAt = new Date().toISOString();
    return;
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
    // Demo mode: log only; ManagerSyndicat would consume from same table
    console.debug("[Demo] Manager notification:", payload);
    return;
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
