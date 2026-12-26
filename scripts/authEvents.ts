// Lets the API classes tell AuthContext that the server says "not logged in"
// (e.g. the session expired), without the API classes depending on React.

const listeners = new Set<() => void>();

/** Statuses the backend uses for a request made without a valid session. */
export function isUnauthorizedStatus(status: number) {
  // 401: views that check request.user themselves.
  // 403: DRF IsAuthenticated views with session auth.
  return status === 401 || status === 403;
}

export function notifyUnauthorized() {
  listeners.forEach((callback) => callback());
}

export function onUnauthorized(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
