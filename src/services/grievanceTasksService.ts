/**
 * Grievance Tasks Service
 * Persisted to-do items per grievance.
 */

import { COL_GRIEVANCE_TASKS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export interface GrievanceTask {
  id: string;
  grievance_id: string;
  label: string;
  done: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const demoTasks: GrievanceTask[] = [];

export async function listGrievanceTasks(grievanceId: string): Promise<GrievanceTask[]> {
  if (!isSupabaseConfigured) {
    return demoTasks.filter((t) => t.grievance_id === grievanceId);
  }
  const { data, error } = await supabase
    .from("grievance_tasks")
    .select(COL_GRIEVANCE_TASKS)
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
    const task: GrievanceTask = {
      id: `task-${crypto.randomUUID()}`,
      grievance_id: grievanceId,
      label,
      done: false,
      sort_order: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoTasks.push(task);
    return task;
  }
  const { data, error } = await supabase
    .from("grievance_tasks")
    .insert({ grievance_id: grievanceId, label, done: false, sort_order: 0 } as never)
    .select(COL_GRIEVANCE_TASKS)
    .single();
  if (error) throw error;
  return data as GrievanceTask;
}

export async function updateGrievanceTask(
  taskId: string,
  patch: { done?: boolean; label?: string }
): Promise<GrievanceTask> {
  if (!isSupabaseConfigured) {
    const idx = demoTasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error("Task not found");
    demoTasks[idx] = { ...demoTasks[idx], ...patch, updated_at: new Date().toISOString() };
    return demoTasks[idx];
  }
  const { data, error } = await supabase
    .from("grievance_tasks")
    .update({ ...patch, updated_at: new Date().toISOString() } as never)
    .eq("id", taskId)
    .select(COL_GRIEVANCE_TASKS)
    .single();
  if (error) throw error;
  return data as GrievanceTask;
}

export async function deleteGrievanceTask(taskId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const idx = demoTasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) demoTasks.splice(idx, 1);
    return;
  }
  const { error } = await supabase.from("grievance_tasks").delete().eq("id", taskId);
  if (error) throw error;
}
