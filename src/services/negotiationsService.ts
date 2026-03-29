import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  COL_NEGOTIATIONS,
  COL_NEGOTIATION_PROPOSALS
} from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type {
  Negotiation,
  NegotiationProposal,
  NegotiationStatus,
  ProposalStatus,
  Inserts
} from "../types/supabase";

export interface CreateNegotiationPayload
  extends Pick<
    Inserts<"negotiations">,
    "title" | "description" | "employer_name" | "sector" | "start_date" | "chief_negotiator"
  > {
  negotiation_team?: string[];
}

export interface NegotiationFilters {
  status?: NegotiationStatus;
  search?: string;
}

const demoNegotiations: Negotiation[] = [
  {
    id: "NEG-2026-001",
    title: "Renouvellement convention collective 2026-2029",
    description: "Négociation du renouvellement de la convention collective pour les 3 prochaines années.",
    status: "in_progress",
    employer_name: "Manufacture ABC",
    sector: "Industrie manufacturière",
    start_date: "2026-01-15",
    end_date: null,
    next_meeting_date: "2026-03-01",
    chief_negotiator: "Pierre Dubois",
    negotiation_team: ["Marie Lefebvre", "Jean Tremblay"],
    created_by: null,
    created_at: "2026-01-10T09:00:00-05:00",
    updated_at: "2026-02-20T14:30:00-05:00"
  },
  {
    id: "NEG-2026-002",
    title: "Révision des avantages sociaux",
    description: "Négociation spécifique sur les avantages sociaux et la couverture d'assurance.",
    status: "preparation",
    employer_name: "Services financiers XYZ",
    sector: "Services financiers",
    start_date: null,
    end_date: null,
    next_meeting_date: "2026-03-15",
    chief_negotiator: "Sylvie Martin",
    negotiation_team: ["Luc Bergeron"],
    created_by: null,
    created_at: "2026-02-01T10:00:00-05:00",
    updated_at: "2026-02-01T10:00:00-05:00"
  }
];

const demoProposals: NegotiationProposal[] = [
  {
    id: "PROP-001",
    negotiation_id: "NEG-2026-001",
    category: "wages",
    description: "Augmentation salariale de 3% par année sur 3 ans",
    union_position: "Demande initiale: 4% par année",
    employer_response: "Offre initiale: 2% par année",
    status: "under_discussion",
    created_at: "2026-01-20T11:00:00-05:00",
    updated_at: "2026-02-15T16:00:00-05:00"
  },
  {
    id: "PROP-002",
    negotiation_id: "NEG-2026-001",
    category: "working_hours",
    description: "Flexibilité des horaires de travail",
    union_position: "Demande de flexibilité pour les parents",
    employer_response: null,
    status: "proposed",
    created_at: "2026-02-01T09:00:00-05:00",
    updated_at: "2026-02-01T09:00:00-05:00"
  }
];

export async function listNegotiations(filters: NegotiationFilters = {}): Promise<Negotiation[]> {
  if (!isSupabaseConfigured) {
    let filteredNegotiations = [...demoNegotiations];
    if (filters.status) {
      filteredNegotiations = filteredNegotiations.filter((n) => n.status === filters.status);
    }
    if (filters.search) {
      const needle = filters.search.toLowerCase();
      filteredNegotiations = filteredNegotiations.filter(
        (n) =>
          n.title.toLowerCase().includes(needle) ||
          n.employer_name.toLowerCase().includes(needle) ||
          n.sector?.toLowerCase().includes(needle)
      );
    }
    return filteredNegotiations;
  }

  let query = supabase.from("negotiations").select(COL_NEGOTIATIONS).order("created_at", {
    ascending: false
  });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,employer_name.ilike.%${filters.search}%,sector.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as Negotiation[];
}

export async function getNegotiationById(negotiationId: string): Promise<Negotiation | null> {
  if (!isSupabaseConfigured) {
    return demoNegotiations.find((n) => n.id === negotiationId) ?? null;
  }

  const { data, error } = await supabase
    .from("negotiations")
    .select(COL_NEGOTIATIONS)
    .eq("id", negotiationId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Negotiation | null;
}

export async function createNegotiation(payload: CreateNegotiationPayload): Promise<Negotiation> {
  if (!isSupabaseConfigured) {
    const demoNegotiation: Negotiation = {
      id: `NEG-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      title: payload.title,
      description: payload.description ?? null,
      status: "preparation",
      employer_name: payload.employer_name,
      sector: payload.sector ?? null,
      start_date: payload.start_date ?? null,
      end_date: null,
      next_meeting_date: null,
      chief_negotiator: payload.chief_negotiator ?? null,
      negotiation_team: payload.negotiation_team ?? null,
      created_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoNegotiations.unshift(demoNegotiation);
    return demoNegotiation;
  }

  const { data, error } = await supabase
    .from("negotiations")
    .insert({
      title: payload.title,
      description: payload.description ?? null,
      employer_name: payload.employer_name,
      sector: payload.sector ?? null,
      start_date: payload.start_date ?? null,
      chief_negotiator: payload.chief_negotiator ?? null,
      negotiation_team: payload.negotiation_team ?? null,
      status: "preparation"
    } as never)
    .select(COL_NEGOTIATIONS)
    .single();
  if (error) {
    throw error;
  }
  return data as Negotiation;
}

export async function updateNegotiation(
  negotiationId: string,
  patch: Partial<Negotiation>
): Promise<Negotiation> {
  if (!isSupabaseConfigured) {
    const index = demoNegotiations.findIndex((n) => n.id === negotiationId);
    if (index < 0) {
      throw new Error("Negotiation not found");
    }
    const updated: Negotiation = {
      ...demoNegotiations[index],
      ...patch,
      updated_at: new Date().toISOString()
    };
    demoNegotiations[index] = updated;
    return updated;
  }

  const { data, error } = await supabase
    .from("negotiations")
    .update({ ...patch, updated_at: new Date().toISOString() } as never)
    .eq("id", negotiationId)
    .select(COL_NEGOTIATIONS)
    .single();
  if (error) {
    throw error;
  }
  return data as Negotiation;
}

export async function listNegotiationProposals(negotiationId: string): Promise<NegotiationProposal[]> {
  if (!isSupabaseConfigured) {
    return demoProposals.filter((p) => p.negotiation_id === negotiationId);
  }

  const { data, error } = await supabase
    .from("negotiation_proposals")
    .select(COL_NEGOTIATION_PROPOSALS)
    .eq("negotiation_id", negotiationId)
    .order("created_at", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as NegotiationProposal[];
}

export async function createNegotiationProposal(
  negotiationId: string,
  payload: Omit<Inserts<"negotiation_proposals">, "negotiation_id">
): Promise<NegotiationProposal> {
  if (!isSupabaseConfigured) {
    const proposal: NegotiationProposal = {
      id: `PROP-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      negotiation_id: negotiationId,
      category: payload.category ?? "other",
      description: payload.description,
      union_position: payload.union_position ?? null,
      employer_response: payload.employer_response ?? null,
      status: payload.status ?? "proposed",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoProposals.push(proposal);
    return proposal;
  }

  const { data, error } = await supabase
    .from("negotiation_proposals")
    .insert({
      negotiation_id: negotiationId,
      category: payload.category ?? "other",
      description: payload.description,
      union_position: payload.union_position ?? null,
      employer_response: payload.employer_response ?? null,
      status: payload.status ?? "proposed"
    } as never)
    .select(COL_NEGOTIATION_PROPOSALS)
    .single();
  if (error) {
    throw error;
  }
  return data as NegotiationProposal;
}

export async function updateProposalStatus(
  proposalId: string,
  status: ProposalStatus
): Promise<NegotiationProposal> {
  if (!isSupabaseConfigured) {
    const index = demoProposals.findIndex((p) => p.id === proposalId);
    if (index < 0) {
      throw new Error("Proposal not found");
    }
    const updated: NegotiationProposal = {
      ...demoProposals[index],
      status,
      updated_at: new Date().toISOString()
    };
    demoProposals[index] = updated;
    return updated;
  }

  const { data, error } = await supabase
    .from("negotiation_proposals")
    .update({ status, updated_at: new Date().toISOString() } as never)
    .eq("id", proposalId)
    .select(COL_NEGOTIATION_PROPOSALS)
    .single();
  if (error) {
    throw error;
  }
  return data as NegotiationProposal;
}

export function subscribeToNegotiations(
  onChange: (negotiation: Negotiation) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("negotiations-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "negotiations" },
      (payload) => {
        const next = payload.new as Negotiation;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromNegotiations(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
