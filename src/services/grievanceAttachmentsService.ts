/**
 * Grievance Attachments Service
 * File attachments for grievances (e.g. from Consultation form).
 */

import { COL_GRIEVANCE_ATTACHMENTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { uploadFile } from "./storageService";

export interface GrievanceAttachment {
  id: string;
  grievance_id: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
}

export async function listGrievanceAttachments(grievanceId: string): Promise<GrievanceAttachment[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("grievance_attachments")
    .select(COL_GRIEVANCE_ATTACHMENTS)
    .eq("grievance_id", grievanceId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as GrievanceAttachment[];
}

export async function addGrievanceAttachment(
  grievanceId: string,
  file: File
): Promise<GrievanceAttachment> {
  const path = `${grievanceId}/${crypto.randomUUID()}-${file.name}`;
  const { url, path: storagePath } = await uploadFile("grievance-attachments", path, file);

  if (!isSupabaseConfigured) {
    // Demo mode: attachment URLs not persisted; file names are in grievance description
    return {
      id: `att-${crypto.randomUUID()}`,
      grievance_id: grievanceId,
      file_name: file.name,
      file_url: url,
      file_size: file.size,
      mime_type: file.type,
      created_at: new Date().toISOString()
    };
  }

  const { data, error } = await supabase
    .from("grievance_attachments")
    .insert({
      grievance_id: grievanceId,
      file_name: file.name,
      file_url: storagePath,
      file_size: file.size,
      mime_type: file.type || null
    } as never)
    .select(COL_GRIEVANCE_ATTACHMENTS)
    .single();
  if (error) throw error;
  return data as GrievanceAttachment;
}
