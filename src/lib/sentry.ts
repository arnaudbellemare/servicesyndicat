/**
 * Sentry initialization - runs when VITE_SENTRY_DSN is set.
 * Error tracking in production.
 */

import * as Sentry from "@sentry/react";

const DSN = import.meta.env.VITE_SENTRY_DSN as string | undefined;

export function initSentry(): void {
  if (!DSN || typeof DSN !== "string" || DSN.length < 10) return;

  Sentry.init({
    dsn: DSN,
    environment: import.meta.env.MODE,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({ maskAllText: true, blockAllMedia: true })
    ],
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1
  });
}

export function captureException(error: unknown): void {
  if (!DSN) return;
  Sentry.captureException(error);
}
