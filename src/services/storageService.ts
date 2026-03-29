/**
 * Storage Service
 * Supabase Storage uploads for tenant documents and grievance attachments.
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export type StorageBucket = "tenant-documents" | "grievance-attachments";

/** Short-lived links reduce exposure if a URL is leaked (refresh on each view). */
export const STORAGE_SIGNED_URL_VIEW_TTL_SECONDS = 60 * 60;

/** Slightly longer TTL right after upload so the uploader can preview. */
const STORAGE_SIGNED_URL_UPLOAD_TTL_SECONDS = 60 * 90;

export interface UploadResult {
  /** Time-limited URL for immediate preview */
  url: string;
  /** Persist this in the database — not the full URL */
  path: string;
}

export async function uploadFile(
  bucket: StorageBucket,
  path: string,
  file: File
): Promise<UploadResult> {
  if (!isSupabaseConfigured) {
    return { url: URL.createObjectURL(file), path: `demo/${path}` };
  }

  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: true
  });

  if (error) throw error;

  const { data: signed, error: signError } = await supabase.storage
    .from(bucket)
    .createSignedUrl(data.path, STORAGE_SIGNED_URL_UPLOAD_TTL_SECONDS);

  if (signError) throw signError;

  return { url: signed.signedUrl, path: data.path };
}

/**
 * Stored value may be a bucket-relative path (preferred) or a legacy public URL.
 */
export async function getSignedUrlForStoredPath(
  bucket: StorageBucket,
  stored: string,
  expiresIn = STORAGE_SIGNED_URL_VIEW_TTL_SECONDS
): Promise<string> {
  if (!isSupabaseConfigured) return stored;
  if (stored.startsWith("http://") || stored.startsWith("https://")) {
    return stored;
  }
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(stored, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}
