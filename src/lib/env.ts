/**
 * Environment utilities for production readiness.
 * Use these to gate demo-only features or adjust behavior by environment.
 */

export const isProduction = import.meta.env.PROD;
export const isDevelopment = import.meta.env.DEV;
