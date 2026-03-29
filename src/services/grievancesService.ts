import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_GRIEVANCES, COL_GRIEVANCE_COMMENTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type {
  Grievance,
  GrievanceCategory,
  GrievanceComment,
  GrievanceStatus,
  Inserts,
  Updates
} from "../types/supabase";

export interface CreateGrievancePayload
  extends Pick<
    Inserts<"grievances">,
    | "title"
    | "member_name"
    | "member_email"
    | "member_phone"
    | "description"
    | "priority"
    | "category"
    | "employer_name"
    | "workplace_location"
  > {
  assigned_to?: string | null;
}

export interface GrievanceFilters {
  status?: GrievanceStatus;
  category?: GrievanceCategory;
  assignedTo?: string;
  search?: string;
}

const demoGrievances: Grievance[] = [
  {
    id: "PLT-2026-001",
    title: "Conditions de travail - Surcharge de travail",
    description: [
      "MEMBRE: Jean Tremblay",
      "EMPLOYEUR: Manufacture ABC",
      "LIEU: Usine principale, Montréal",
      "TÉLÉPHONE: 514-555-0101",
      "CATÉGORIE: working_conditions",
      "",
      "DESCRIPTION:",
      "Le membre dénonce une surcharge de travail excessive depuis 3 mois.",
      "Les heures supplémentaires obligatoires dépassent les limites de la convention.",
      "Aucune compensation n'a été offerte pour les quarts de travail prolongés.",
      "",
      "Demande: Application stricte des heures prévues à la convention collective."
    ].join("\n"),
    status: "submitted",
    priority: "high",
    category: "working_conditions",
    member_name: "Jean Tremblay",
    member_email: "jean.tremblay@email.com",
    member_phone: "514-555-0101",
    employer_name: "Manufacture ABC",
    workplace_location: "Montréal",
    resolution_date: null,
    created_by: null,
    assigned_to: null,
    created_at: "2026-02-20T10:00:00-05:00",
    updated_at: "2026-02-20T10:00:00-05:00"
  },
  {
    id: "PLT-2026-002",
    title: "Discrimination - Promotion refusée",
    description: [
      "MEMBRE: Marie Lavoie",
      "EMPLOYEUR: Services financiers XYZ",
      "LIEU: Bureau principal, Québec",
      "TÉLÉPHONE: 418-555-0202",
      "CATÉGORIE: discrimination",
      "",
      "DESCRIPTION:",
      "Le membre postule à une promotion pour laquelle elle est qualifiée.",
      "Le poste a été attribué à un candidat moins expérimenté.",
      "Des commentaires inappropriés ont été faits par le superviseur.",
      "Demande: Enquête sur le processus de sélection et révision de la décision."
    ].join("\n"),
    status: "under_review",
    priority: "urgent",
    category: "discrimination",
    member_name: "Marie Lavoie",
    member_email: "marie.lavoie@email.com",
    member_phone: "418-555-0202",
    employer_name: "Services financiers XYZ",
    workplace_location: "Québec",
    resolution_date: null,
    created_by: null,
    assigned_to: "Pierre Dubois",
    created_at: "2026-02-15T14:30:00-05:00",
    updated_at: "2026-02-18T09:15:00-05:00"
  },
  {
    id: "PLT-2026-003",
    title: "Congédiement sans cause apparente",
    description: [
      "MEMBRE: Robert Gagnon",
      "EMPLOYEUR: Transport Express",
      "LIEU: Dépôt Laval",
      "TÉLÉPHONE: 450-555-0303",
      "CATÉGORIE: termination",
      "",
      "DESCRIPTION:",
      "Le membre a été congédié après 12 ans de service sans aucun avertissement.",
      "Son dossier disciplinaire est vierge.",
      "D'autres employés ont été gardés malgré des infractions similaires.",
      "",
      "Demande: Réintégration avec salaire conservé ou indemnité équitable."
    ].join("\n"),
    status: "in_negotiation",
    priority: "urgent",
    category: "termination",
    member_name: "Robert Gagnon",
    member_email: "robert.gagnon@email.com",
    member_phone: "450-555-0303",
    employer_name: "Transport Express",
    workplace_location: "Laval",
    resolution_date: null,
    created_by: null,
    assigned_to: "Sylvie Martin",
    created_at: "2026-02-10T08:45:00-05:00",
    updated_at: "2026-02-22T16:20:00-05:00"
  }
];

const demoComments: GrievanceComment[] = [
  {
    id: "cmt-1",
    grievance_id: "PLT-2026-002",
    author_id: null,
    body: "Première rencontre avec le membre effectuée. Collecte des documents en cours.",
    created_at: "2026-02-18T09:15:00-05:00"
  }
];

export async function listGrievances(filters: GrievanceFilters = {}): Promise<Grievance[]> {
  if (!isSupabaseConfigured) {
    let filteredGrievances = [...demoGrievances];
    if (filters.status) {
      filteredGrievances = filteredGrievances.filter((g) => g.status === filters.status);
    }
    if (filters.category) {
      filteredGrievances = filteredGrievances.filter((g) => g.category === filters.category);
    }
    if (filters.search) {
      const needle = filters.search.toLowerCase();
      filteredGrievances = filteredGrievances.filter(
        (g) =>
          g.title.toLowerCase().includes(needle) ||
          g.member_name.toLowerCase().includes(needle) ||
          g.employer_name?.toLowerCase().includes(needle)
      );
    }
    return filteredGrievances;
  }

  let query = supabase.from("grievances").select(COL_GRIEVANCES).order("created_at", {
    ascending: false
  });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.category) {
    query = query.eq("category", filters.category);
  }
  if (filters.assignedTo) {
    query = query.eq("assigned_to", filters.assignedTo);
  }
  if (filters.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,member_name.ilike.%${filters.search}%,employer_name.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as Grievance[];
}

export async function getGrievanceById(grievanceId: string): Promise<Grievance | null> {
  if (!isSupabaseConfigured) {
    return demoGrievances.find((g) => g.id === grievanceId) ?? null;
  }

  const { data, error } = await supabase
    .from("grievances")
    .select(COL_GRIEVANCES)
    .eq("id", grievanceId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Grievance | null;
}

export async function createGrievance(payload: CreateGrievancePayload): Promise<Grievance> {
  if (!isSupabaseConfigured) {
    const demoGrievance: Grievance = {
      id: `PLT-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      title: payload.title,
      member_name: payload.member_name,
      member_email: payload.member_email ?? null,
      member_phone: payload.member_phone ?? null,
      description: payload.description ?? null,
      priority: payload.priority ?? "medium",
      category: payload.category ?? "other",
      employer_name: payload.employer_name ?? null,
      workplace_location: payload.workplace_location ?? null,
      resolution_date: null,
      status: "submitted",
      created_by: null,
      assigned_to: payload.assigned_to ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoGrievances.unshift(demoGrievance);
    return demoGrievance;
  }

  const { data: authUser } = await supabase.auth.getUser();
  const insertPayload = {
    title: payload.title,
    member_name: payload.member_name,
    member_email: payload.member_email ?? null,
    member_phone: payload.member_phone ?? null,
    description: payload.description ?? null,
    priority: payload.priority ?? "medium",
    category: payload.category ?? "other",
    employer_name: payload.employer_name ?? null,
    workplace_location: payload.workplace_location ?? null,
    resolution_date: null,
    status: "submitted",
    assigned_to: payload.assigned_to ?? null,
    created_by: authUser.user?.id ?? null
  };

  const { data, error } = await supabase
    .from("grievances")
    .insert(insertPayload as never)
    .select(COL_GRIEVANCES)
    .single();
  if (error) {
    throw error;
  }
  return data as Grievance;
}

export async function updateGrievance(
  grievanceId: string,
  patch: Updates<"grievances">
): Promise<Grievance> {
  if (!isSupabaseConfigured) {
    const index = demoGrievances.findIndex((g) => g.id === grievanceId);
    if (index < 0) {
      throw new Error("Grievance not found");
    }
    const updated: Grievance = {
      ...demoGrievances[index],
      ...patch,
      updated_at: new Date().toISOString()
    };
    demoGrievances[index] = updated;
    return updated;
  }

  const { data, error } = await supabase
    .from("grievances")
    .update({ ...patch, updated_at: new Date().toISOString() } as never)
    .eq("id", grievanceId)
    .select(COL_GRIEVANCES)
    .single();
  if (error) {
    throw error;
  }
  return data as Grievance;
}

export async function listGrievanceComments(grievanceId: string): Promise<GrievanceComment[]> {
  if (!isSupabaseConfigured) {
    return demoComments.filter((c) => c.grievance_id === grievanceId);
  }

  const { data, error } = await supabase
    .from("grievance_comments")
    .select(COL_GRIEVANCE_COMMENTS)
    .eq("grievance_id", grievanceId)
    .order("created_at", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as GrievanceComment[];
}

export async function addGrievanceComment(
  grievanceId: string,
  body: string
): Promise<GrievanceComment> {
  if (!isSupabaseConfigured) {
    const comment: GrievanceComment = {
      id: `demo-comment-${crypto.randomUUID()}`,
      grievance_id: grievanceId,
      author_id: null,
      body,
      created_at: new Date().toISOString()
    };
    demoComments.push(comment);
    return comment;
  }

  const { data: authData } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("grievance_comments")
    .insert({
      grievance_id: grievanceId,
      body,
      author_id: authData.user?.id ?? null
    } as never)
    .select(COL_GRIEVANCE_COMMENTS)
    .single();
  if (error) {
    throw error;
  }
  return data as GrievanceComment;
}

export function subscribeToGrievances(
  onChange: (grievance: Grievance) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("grievances-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "grievances" },
      (payload) => {
        const next = payload.new as Grievance;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromGrievances(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
