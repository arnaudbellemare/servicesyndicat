/**
 * Storage Service
 * Supabase Storage uploads for tenant documents and grievance attachments.
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export type StorageBucket = "tenant-documents" | "grievance-attachments";

export interface UploadResult {
  path: string;
  signedUrl: string;
}

const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function uploadFile(
  bucket: StorageBucket,
  path: string,
  file: File
): Promise<UploadResult> {
  if (!isSupabaseConfigured) {
    // Demo: return blob URL for local preview
    return { signedUrl: URL.createObjectURL(file), path: `demo/${path}` };
  }

  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: true
  });

  if (error) throw error;

  const signedUrl = await createSignedUrl(bucket, data.path);
  return { signedUrl, path: data.path };
}

export async function createSignedUrl(
  bucket: StorageBucket,
  path: string,
  expiresIn = SIGNED_URL_TTL_SECONDS
): Promise<string> {
  if (!isSupabaseConfigured) return path;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}
