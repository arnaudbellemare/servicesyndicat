import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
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

export async function listNegotiations(filters: NegotiationFilters = {}): Promise<Negotiation[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing negotiations");
  }

  let query = supabase.from("negotiations").select("*").order("created_at", {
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
    requireLiveData("Fetching a negotiation");
  }

  const { data, error } = await supabase
    .from("negotiations")
    .select("*")
    .eq("id", negotiationId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Negotiation | null;
}

export async function createNegotiation(payload: CreateNegotiationPayload): Promise<Negotiation> {
  if (!isSupabaseConfigured) {
    requireLiveData("Creating a negotiation");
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
    .select("*")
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
    requireLiveData("Updating a negotiation");
  }

  const { data, error } = await supabase
    .from("negotiations")
    .update({ ...patch, updated_at: new Date().toISOString() } as never)
    .eq("id", negotiationId)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as Negotiation;
}

export async function listNegotiationProposals(negotiationId: string): Promise<NegotiationProposal[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing negotiation proposals");
  }

  const { data, error } = await supabase
    .from("negotiation_proposals")
    .select("*")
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
    requireLiveData("Creating a negotiation proposal");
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
    .select("*")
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
    requireLiveData("Updating a negotiation proposal");
  }

  const { data, error } = await supabase
    .from("negotiation_proposals")
    .update({ status, updated_at: new Date().toISOString() } as never)
    .eq("id", proposalId)
    .select("*")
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
