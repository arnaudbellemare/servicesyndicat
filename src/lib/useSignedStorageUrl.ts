import { useEffect, useState } from "react";
import {
  getSignedUrlForStoredPath,
  STORAGE_SIGNED_URL_VIEW_TTL_SECONDS,
  type StorageBucket
} from "../services/storageService";

/**
 * Resolves a stored storage path (or legacy public URL) to a time-limited signed URL.
 */
export function useSignedStorageUrl(
  bucket: StorageBucket,
  stored: string | null | undefined
): string | null {
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    if (!stored) {
      setHref(null);
      return;
    }
    let cancelled = false;
    void getSignedUrlForStoredPath(bucket, stored, STORAGE_SIGNED_URL_VIEW_TTL_SECONDS)
      .then((url) => {
        if (!cancelled) setHref(url);
      })
      .catch(() => {
        if (!cancelled) setHref(stored);
      });
    return () => {
      cancelled = true;
    };
  }, [bucket, stored]);

  return href;
}
