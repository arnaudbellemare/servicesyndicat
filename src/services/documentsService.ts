import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Document, DocumentCategory } from "../types/supabase";

// ─── Demo data ────────────────────────────────────────────────────────────────

const demoDocuments: Document[] = [
  {
    id: "doc-001",
    building_id: "bld-demo-01",
    title: "Déclaration de copropriété",
    description: "Document constitutif de la copropriété, acte notarié de 2004.",
    category: "declaration",
    file_url: "#",
    file_name: "declaration-copropriete-2004.pdf",
    file_size: 2456789,
    created_by: null,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "doc-002",
    building_id: "bld-demo-01",
    title: "Règlement de l'immeuble",
    description: "Règles de conduite et d'usage des parties communes, version 2022.",
    category: "by_laws",
    file_url: "#",
    file_name: "reglement-immeuble-2022.pdf",
    file_size: 856432,
    created_by: null,
    created_at: "2022-06-01T00:00:00Z",
    updated_at: "2022-06-01T00:00:00Z",
  },
  {
    id: "doc-003",
    building_id: "bld-demo-01",
    title: "Police d'assurance – 2025-2026",
    description: "Couverture de l'immeuble, responsabilité civile et dommages matériels.",
    category: "insurance",
    file_url: "#",
    file_name: "assurance-2025-2026.pdf",
    file_size: 1234567,
    created_by: null,
    created_at: "2025-04-01T00:00:00Z",
    updated_at: "2025-04-01T00:00:00Z",
  },
  {
    id: "doc-004",
    building_id: "bld-demo-01",
    title: "Rapport d'inspection – 2023",
    description: "Inspection quinquennale du bâtiment, réalisée par Inspection Pro Inc.",
    category: "inspection",
    file_url: "#",
    file_name: "inspection-2023.pdf",
    file_size: 5678901,
    created_by: null,
    created_at: "2023-09-15T00:00:00Z",
    updated_at: "2023-09-15T00:00:00Z",
  },
  {
    id: "doc-005",
    building_id: "bld-demo-01",
    title: "États financiers 2025",
    description: "Bilan annuel, état des revenus/dépenses et fonds de prévoyance.",
    category: "financial",
    file_url: "#",
    file_name: "etats-financiers-2025.pdf",
    file_size: 987654,
    created_by: null,
    created_at: "2026-02-01T00:00:00Z",
    updated_at: "2026-02-01T00:00:00Z",
  },
  {
    id: "doc-006",
    building_id: "bld-demo-01",
    title: "Procès-verbal AGA 2025",
    description: "Minutes de l'assemblée générale annuelle du 20 mars 2025.",
    category: "minutes",
    file_url: "#",
    file_name: "pv-aga-2025-03-20.pdf",
    file_size: 345678,
    created_by: null,
    created_at: "2025-04-05T00:00:00Z",
    updated_at: "2025-04-05T00:00:00Z",
  },
];

// ─── Service functions ────────────────────────────────────────────────────────

export interface DocumentFilters {
  category?: DocumentCategory;
  buildingId?: string;
  search?: string;
}

export async function listDocuments(filters: DocumentFilters = {}): Promise<Document[]> {
  if (!isSupabaseConfigured) {
    let result = [...demoDocuments];
    if (filters.category) result = result.filter((d) => d.category === filters.category);
    if (filters.buildingId) result = result.filter((d) => d.building_id === filters.buildingId);
    if (filters.search) {
      const needle = filters.search.toLowerCase();
      result = result.filter(
        (d) =>
          d.title.toLowerCase().includes(needle) ||
          d.description?.toLowerCase().includes(needle)
      );
    }
    return result.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  let query = supabase
    .from("documents")
    .select("*")
    .order("created_at", { ascending: false });

  if (filters.category) query = query.eq("category", filters.category);
  if (filters.buildingId) query = query.eq("building_id", filters.buildingId);
  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Document[];
}

export async function getDocumentById(documentId: string): Promise<Document | null> {
  if (!isSupabaseConfigured) {
    return demoDocuments.find((d) => d.id === documentId) ?? null;
  }

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .maybeSingle();

  if (error) throw error;
  return data as Document | null;
}

export function formatFileSize(bytes: number | null): string {
  if (bytes === null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
