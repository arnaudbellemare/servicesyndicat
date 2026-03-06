/**
 * Storage Service
 * Supabase Storage uploads for tenant documents and grievance attachments.
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export type StorageBucket = "tenant-documents" | "grievance-attachments";

export interface UploadResult {
  url: string;
  path: string;
}

export async function uploadFile(
  bucket: StorageBucket,
  path: string,
  file: File
): Promise<UploadResult> {
  if (!isSupabaseConfigured) {
    // Demo: return blob URL for local preview
    return { url: URL.createObjectURL(file), path: `demo/${path}` };
  }

  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: true
  });

  if (error) throw error;

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
  return { url: urlData.publicUrl, path: data.path };
}

export function getPublicUrl(bucket: StorageBucket, path: string): string {
  if (!isSupabaseConfigured) return path;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
