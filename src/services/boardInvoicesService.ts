/**
 * Board Invoices Service
 * Read-only invoice list for board members.
 */

import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export interface BoardInvoice {
  id: string;
  building_id: string;
  invoice_number: string | null;
  vendor_id: string | null;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  amount_paid: number;
  amount_due: number;
  status: string;
  fund_type: string;
  description: string | null;
  created_at: string;
}

const demoInvoices: BoardInvoice[] = [
  {
    id: "1",
    building_id: "1",
    invoice_number: "103",
    vendor_id: "3",
    invoice_date: "2025-02-01",
    due_date: "2025-03-03",
    total_amount: 22499.37,
    amount_paid: 22499.37,
    amount_due: 0,
    status: "paid",
    fund_type: "operating",
    description: "Frais de gestion février 2025",
    created_at: "2025-02-01T00:00:00Z"
  },
  {
    id: "2",
    building_id: "1",
    invoice_number: "104",
    vendor_id: "3",
    invoice_date: "2025-02-15",
    due_date: "2025-03-17",
    total_amount: 2500,
    amount_paid: 0,
    amount_due: 2500,
    status: "pending_approval",
    fund_type: "operating",
    description: "Frais de gestion extra - À approuver par le conseil",
    created_at: "2025-02-15T00:00:00Z"
  }
];

export async function listBoardInvoices(
  buildingIds: string[],
  filters?: { status?: string }
): Promise<BoardInvoice[]> {
  if (!isSupabaseConfigured) {
    let items = demoInvoices.filter((i) => buildingIds.includes(i.building_id));
    if (filters?.status) items = items.filter((i) => i.status === filters.status);
    return items.sort((a, b) => b.invoice_date.localeCompare(a.invoice_date));
  }

  if (buildingIds.length === 0) return [];

  let query = supabase
    .from("invoices")
    .select("id, building_id, invoice_number, vendor_id, invoice_date, due_date, total_amount, amount_paid, amount_due, status, fund_type, description, created_at")
    .in("building_id", buildingIds)
    .order("invoice_date", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as BoardInvoice[]) || [];
}
