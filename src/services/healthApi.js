/**
 * Health API — /health/live, /health/ready (Health tag in Swagger).
 *
 * Liveness/readiness probes on the real backend. These live outside
 * /api/v1 (see vite.config.js's separate "/health" proxy entry) and are
 * unauthenticated, so they bypass apiFetch/API_BASE_URL entirely.
 * Not currently surfaced in any page — added for completeness with the
 * documented API surface; a future "System status" widget could call
 * these to show whether the backend is reachable.
 */

const HEALTH_BASE_URL = import.meta.env.DEV ? "/health" : "http://13.205.21.213/health";

async function probe(path) {
  const res = await fetch(`${HEALTH_BASE_URL}${path}`);
  let body = null;
  try {
    body = await res.json();
  } catch {
    // some probes return an empty body on success
  }
  return { ok: res.ok, status: res.status, body };
}

// GET /health/live — Liveness probe
export function checkLiveness() {
  return probe("/live");
}

// GET /health/ready — Readiness probe
export function checkReadiness() {
  return probe("/ready");
}
