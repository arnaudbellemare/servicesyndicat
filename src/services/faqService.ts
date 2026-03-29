/**
 * FAQ service - FAQs entered by manager, visible to co-owners
 */

import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_FAQS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export interface FaqItem {
  id: string;
  building_id: string;
  question_fr: string;
  question_en: string;
  answer_fr: string;
  answer_en: string;
  category: string;
  order: number;
  created_at: string;
}

const demoFaqs: FaqItem[] = [
  {
    id: "faq-001",
    building_id: "building-001",
    question_fr: "Comment signaler une fuite d'eau ?",
    question_en: "How do I report a water leak?",
    answer_fr:
      "Soumettez une demande de maintenance via le portail (section Mon locataire > Incidents) ou appelez le gestionnaire en urgence. Pour les urgences 24/7, utilisez le numéro d'urgence indiqué dans le règlement.",
    answer_en:
      "Submit a maintenance request via the portal (Mon locataire > Incidents) or call the manager for emergencies. For 24/7 emergencies, use the number in the by-laws.",
    category: "maintenance",
    order: 1,
    created_at: "2026-01-15T10:00:00-05:00"
  },
  {
    id: "faq-002",
    building_id: "building-001",
    question_fr: "Quand les frais de condo sont-ils dus ?",
    question_en: "When are condo fees due?",
    answer_fr:
      "Les cotisations sont dues le 1er de chaque mois. Un délai de grâce de 10 jours s'applique. Après ce délai, des frais de retard peuvent être appliqués.",
    answer_en:
      "Fees are due on the 1st of each month. A 10-day grace period applies. Late fees may be applied after this period.",
    category: "finance",
    order: 2,
    created_at: "2026-01-15T10:00:00-05:00"
  },
  {
    id: "faq-003",
    building_id: "building-001",
    question_fr: "Comment déposer une plainte pour bruit ?",
    question_en: "How do I file a noise complaint?",
    answer_fr:
      "Remplissez une demande de type « plainte » via le portail (Mon locataire > Incidents). Précisez l'unité concernée, la date/heure et la nature du bruit. Le syndicat transmettra la plainte au copropriétaire ou au gestionnaire.",
    answer_en:
      "Submit a complaint request via the portal (Mon locataire > Incidents). Specify the unit, date/time and nature of the noise. The syndicate will forward the complaint.",
    category: "complaints",
    order: 3,
    created_at: "2026-01-15T10:00:00-05:00"
  },
  {
    id: "faq-004",
    building_id: "building-001",
    question_fr: "Où consulter le règlement de copropriété ?",
    question_en: "Where can I view the by-laws?",
    answer_fr:
      "Le règlement est disponible dans Mon locataire > Règlement. Vous pouvez également le télécharger depuis la section Documents.",
    answer_en:
      "The by-laws are in Mon locataire > Regulations. You can also download them from the Documents section.",
    category: "documents",
    order: 4,
    created_at: "2026-01-15T10:00:00-05:00"
  }
];

export async function listFaqs(buildingId: string): Promise<FaqItem[]> {
  if (!isSupabaseConfigured) {
    return demoFaqs.filter((f) => f.building_id === buildingId).sort((a, b) => a.order - b.order);
  }

  const { data, error } = await supabase
    .from("faqs")
    .select(COL_FAQS)
    .eq("building_id", buildingId)
    .order("order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as FaqItem[];
}

export function subscribeToFaqs(onChange: () => void): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }
  return supabase
    .channel("faqs-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "faqs" },
      () => {
        onChange();
      }
    )
    .subscribe();
}

export function unsubscribeFromFaqs(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
