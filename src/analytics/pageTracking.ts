import { trackEvent } from "./tinybird";

const SESSION_KEY = "syndicat_session_id";
const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes

interface PageHitPayload {
  path: string;
  referrer: string;
  session_id: string;
}

function getOrCreateSessionId(): string {
  const stored = sessionStorage.getItem(SESSION_KEY);
  const timestamp = Date.now();

  if (stored) {
    const { id, createdAt } = JSON.parse(stored);
    if (timestamp - createdAt < SESSION_DURATION) {
      // Update timestamp to extend session
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id, createdAt: timestamp }));
      return id;
    }
  }

  const newId = `${timestamp}-${Math.random().toString(36).substring(2, 9)}`;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: newId, createdAt: timestamp }));
  return newId;
}

function trackPageHit(payload: PageHitPayload): void {
  void trackEvent({
    event: "page_hit",
    path: payload.path,
    referrer: payload.referrer,
    session_id: payload.session_id
  });
}

export function initializePageTracking(): void {
  const sessionId = getOrCreateSessionId();

  // Track initial page
  trackPageHit({
    path: window.location.pathname,
    referrer: document.referrer,
    session_id: sessionId
  });

  // Track subsequent navigations
  let lastPath = window.location.pathname;

  const observer = new MutationObserver(() => {
    const currentPath = window.location.pathname;
    if (currentPath !== lastPath) {
      lastPath = currentPath;
      trackPageHit({
        path: currentPath,
        referrer: document.referrer,
        session_id: sessionId
      });
    }
  });

  observer.observe(document, { subtree: true, childList: true });
}
