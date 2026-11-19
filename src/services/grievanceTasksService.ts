/**
 * Grievance Tasks Service
 * Persisted to-do items per grievance.
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

export interface GrievanceTask {
  id: string;
  grievance_id: string;
  label: string;
  done: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export async function listGrievanceTasks(grievanceId: string): Promise<GrievanceTask[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing grievance tasks");
  }
  const { data, error } = await supabase
    .from("grievance_tasks")
    .select("*")
    .eq("grievance_id", grievanceId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as GrievanceTask[];
}

export async function createGrievanceTask(
  grievanceId: string,
  label: string
): Promise<GrievanceTask> {
  if (!isSupabaseConfigured) {
    requireLiveData("Creating a grievance task");
  }
  const { data, error } = await supabase
    .from("grievance_tasks")
    .insert({ grievance_id: grievanceId, label, done: false, sort_order: 0 } as never)
    .select("*")
    .single();
  if (error) throw error;
  return data as GrievanceTask;
}

export async function updateGrievanceTask(
  taskId: string,
  patch: { done?: boolean; label?: string }
): Promise<GrievanceTask> {
  if (!isSupabaseConfigured) {
    requireLiveData("Updating a grievance task");
  }
  const { data, error } = await supabase
    .from("grievance_tasks")
    .update({ ...patch, updated_at: new Date().toISOString() } as never)
    .eq("id", taskId)
    .select("*")
    .single();
  if (error) throw error;
  return data as GrievanceTask;
}

export async function deleteGrievanceTask(taskId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    requireLiveData("Deleting a grievance task");
  }
  const { error } = await supabase.from("grievance_tasks").delete().eq("id", taskId);
  if (error) throw error;
}
