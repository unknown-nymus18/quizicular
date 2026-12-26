// Lets the API classes tell AuthContext that the server says "not logged in"
// (e.g. the session expired), without the API classes depending on React.

const UNAUTHORIZED_EVENT = "auth:unauthorized";

/** Statuses the backend uses for a request made without a valid session. */
export function isUnauthorizedStatus(status: number) {
  // 401: views that check request.user themselves (e.g. update-points).
  // 403: DRF IsAuthenticated views with session auth.
  return status === 401 || status === 403;
}

export function notifyUnauthorized() {
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
}

export function onUnauthorized(callback: () => void) {
  window.addEventListener(UNAUTHORIZED_EVENT, callback);
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, callback);
}
