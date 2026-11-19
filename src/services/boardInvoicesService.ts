/**
 * Board Invoices Service
 * Read-only invoice list for board members.
 */

import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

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

export async function listBoardInvoices(
  buildingIds: string[],
  filters?: { status?: string }
): Promise<BoardInvoice[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing board invoices");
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
