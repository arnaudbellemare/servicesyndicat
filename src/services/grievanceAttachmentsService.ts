/**
 * Grievance Attachments Service
 * File attachments for grievances (e.g. from Consultation form).
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { createSignedUrl, uploadFile } from "./storageService";

export interface GrievanceAttachment {
  id: string;
  grievance_id: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
}

const GRIEVANCE_ATTACHMENT_COLUMNS = [
  "id",
  "grievance_id",
  "file_name",
  "file_url",
  "file_size",
  "mime_type",
  "created_at"
].join(", ");

async function hydrateGrievanceAttachment(
  attachment: GrievanceAttachment
): Promise<GrievanceAttachment> {
  if (!isSupabaseConfigured || !attachment.file_url || /^https?:\/\//.test(attachment.file_url)) {
    return attachment;
  }

  return {
    ...attachment,
    file_url: await createSignedUrl("grievance-attachments", attachment.file_url)
  };
}

export async function listGrievanceAttachments(grievanceId: string): Promise<GrievanceAttachment[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("grievance_attachments")
    .select(GRIEVANCE_ATTACHMENT_COLUMNS)
    .eq("grievance_id", grievanceId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return Promise.all(((data ?? []) as GrievanceAttachment[]).map(hydrateGrievanceAttachment));
}

export async function addGrievanceAttachment(
  grievanceId: string,
  file: File
): Promise<GrievanceAttachment> {
  const path = `${grievanceId}/${crypto.randomUUID()}-${file.name}`;
  const { path: storedPath, signedUrl } = await uploadFile("grievance-attachments", path, file);

  if (!isSupabaseConfigured) {
    // Demo mode: attachment URLs not persisted; file names are in grievance description
    return {
      id: `att-${crypto.randomUUID()}`,
      grievance_id: grievanceId,
      file_name: file.name,
      file_url: signedUrl,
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
      file_url: storedPath,
      file_size: file.size,
      mime_type: file.type || null
    } as never)
    .select(GRIEVANCE_ATTACHMENT_COLUMNS)
    .single();
  if (error) throw error;
  return hydrateGrievanceAttachment(data as GrievanceAttachment);
}
