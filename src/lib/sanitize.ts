/**
 * Sanitize user input for safe interpolation into PostgREST filter strings.
 * Strips characters that could break `.or()` grammar or inject operators.
 */
export function sanitizeForPostgrest(input: string): string {
  return input.replace(/[.,%()\\*]/g, "");
}
