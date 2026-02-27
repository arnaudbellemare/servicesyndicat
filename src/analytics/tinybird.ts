const TINYBIRD_TOKEN = import.meta.env.VITE_TINYBIRD_TOKEN;
const TINYBIRD_HOST = "https://api.us-east.tinybird.co";

interface EventPayload {
  event: string;
  [key: string]: string | number | boolean | undefined | null;
}

function sanitizePayload(payload: EventPayload): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    sanitized[key] = String(value);
  }
  return sanitized;
}

export async function trackEvent(payload: EventPayload): Promise<void> {
  if (!TINYBIRD_TOKEN) return;

  const sanitized = sanitizePayload(payload);

  try {
    await fetch(`${TINYBIRD_HOST}/v0/events?name=syndicat_events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TINYBIRD_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(sanitized)
    });
  } catch (error) {
    // Log analytics errors for monitoring (don't throw to avoid breaking user experience)
    console.error("[Analytics] Failed to track event:", { event: payload.event, error });
    
    // Optionally send to error tracking service
    if (typeof window !== "undefined" && (window as unknown as { Sentry?: { captureException: (e: unknown) => void } }).Sentry) {
      (window as unknown as { Sentry: { captureException: (e: unknown) => void } }).Sentry.captureException(error);
    }
  }
}
