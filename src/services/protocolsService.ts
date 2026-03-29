/**
 * Protocols service - step-by-step to-dos for co-owner situations
 * Manager enters protocols; co-owners follow step-by-step guides
 */

import { COL_PROTOCOLS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export interface ProtocolStep {
  order: number;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
}

export interface Protocol {
  id: string;
  building_id: string;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  category: string;
  steps: ProtocolStep[];
  created_at: string;
}

const demoProtocols: Protocol[] = [
  {
    id: "proto-001",
    building_id: "building-001",
    title_fr: "Louer mon unité",
    title_en: "Renting my unit",
    description_fr: "Étapes pour louer votre unité en conformité avec le syndicat.",
    description_en: "Steps to rent your unit in compliance with the syndicate.",
    category: "tenant",
    steps: [
      {
        order: 1,
        title_fr: "Informez le syndicat",
        title_en: "Notify the syndicate",
        description_fr: "Avis préalable par courriel ou courrier au gestionnaire.",
        description_en: "Prior notice by email or mail to the manager."
      },
      {
        order: 2,
        title_fr: "Fournir les documents du locataire",
        title_en: "Provide tenant documents",
        description_fr: "Bail signé, preuve d'assurance du locataire, reconnaissance du règlement.",
        description_en: "Signed lease, tenant insurance proof, acknowledgment of by-laws."
      },
      {
        order: 3,
        title_fr: "Enregistrer dans Mon locataire",
        title_en: "Register in My tenant",
        description_fr: "Remplir les informations du locataire dans le portail (Mon locataire > Info locataire).",
        description_en: "Enter tenant information in the portal (My tenant > Tenant info)."
      }
    ],
    created_at: "2026-01-15T10:00:00-05:00"
  },
  {
    id: "proto-002",
    building_id: "building-001",
    title_fr: "Signaler une réparation",
    title_en: "Report a repair",
    description_fr: "Procédure pour demander une intervention de maintenance.",
    description_en: "Procedure to request a maintenance intervention.",
    category: "maintenance",
    steps: [
      {
        order: 1,
        title_fr: "Soumettez une demande",
        title_en: "Submit a request",
        description_fr: "Mon locataire > Incidents, ou via le formulaire de demande.",
        description_en: "My tenant > Incidents, or via the request form."
      },
      {
        order: 2,
        title_fr: "Indiquez l'urgence",
        title_en: "Indicate urgency",
        description_fr: "Urgent (fuite, électricité) ou standard.",
        description_en: "Urgent (leak, electricity) or standard."
      },
      {
        order: 3,
        title_fr: "Suivi",
        title_en: "Follow-up",
        description_fr: "Consultez l'état de votre demande dans Incidents.",
        description_en: "Check the status of your request in Incidents."
      }
    ],
    created_at: "2026-01-15T10:00:00-05:00"
  }
];

export async function listProtocols(buildingId: string): Promise<Protocol[]> {
  if (!isSupabaseConfigured) {
    return demoProtocols.filter((p) => p.building_id === buildingId);
  }

  const { data, error } = await supabase
    .from("protocols")
    .select(COL_PROTOCOLS)
    .eq("building_id", buildingId)
    .order("title_fr", { ascending: true });

  if (error) throw error;
  return (data ?? []) as Protocol[];
}
