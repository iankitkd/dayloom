export const AI_ROUTE_PATTERNS = ['/ai/', '/search/semantic'];
export const AUTH_ROUTE_PATTERNS = ['/auth/'];

/**
 * Utility function to check if a URL belongs to AI endpoints.
 */
export function isAiRoute(url: string): boolean {
  const normalizedUrl = (url || '').toLowerCase();
  return AI_ROUTE_PATTERNS.some((pattern) => normalizedUrl.includes(pattern));
}

/**
 * Utility function to check if a URL belongs to Authentication endpoints.
 */
export function isAuthRoute(url: string): boolean {
  const normalizedUrl = (url || '').toLowerCase();
  return AUTH_ROUTE_PATTERNS.some((pattern) => normalizedUrl.includes(pattern));
}
