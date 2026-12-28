import { isUnauthorizedStatus, notifyUnauthorized } from './authEvents';

// The same backend the web app talks to. Set EXPO_PUBLIC_API_BASE_URL in .env
// to use another one (see .env.example).
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://quizicular.onrender.com';

interface Options {
  method?: 'GET' | 'POST';
  /** Sent as JSON, or as an upload when it is FormData. */
  body?: unknown;
  /** Set to false when a 401 does not mean the session expired (e.g. login). */
  notifyIfUnauthorized?: boolean;
}

/**
 * Calls the backend and returns the parsed JSON, or throws an Error whose
 * message can be shown to the user. The session cookie is stored and sent by
 * the platform's native networking.
 */
export async function request<T>(
  path: string,
  { method = 'GET', body, notifyIfUnauthorized = true }: Options = {}
): Promise<T> {
  const isUpload = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api/${path}`, {
      method,
      // For uploads, fetch sets the Content-Type itself.
      headers: isUpload ? undefined : { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: isUpload ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    // The message below hides the cause, so show it to developers.
    if (__DEV__) console.warn(`${method} ${path} got no response:`, error);
    throw new Error('Could not reach the server. Check your internet connection.');
  }

  if (response.ok) return response.json();

  if (notifyIfUnauthorized && isUnauthorizedStatus(response.status)) {
    notifyUnauthorized(); // the server no longer sees us as logged in
  }
  throw new Error(await getErrorMessage(response));
}

async function getErrorMessage(response: Response) {
  switch (response.status) {
    case 400:
      return (
        (await getValidationMessage(response)) ?? 'Invalid request. Please check your input.'
      );
    case 401:
      return 'Invalid email or password. Please try again.';
    case 403:
      return 'Access denied.';
    case 404:
      return 'Service not found. Please contact support.';
    case 500:
      return 'Server error. Please try again later.';
    default:
      return `Request failed (${response.status}). Please try again.`;
  }
}

/** The backend answers { error: "message" } or, for invalid fields, { field: ["message"] }. */
async function getValidationMessage(response: Response) {
  try {
    const [first] = Object.values(await response.json()).flat();
    return typeof first === 'string' ? first : null;
  } catch {
    return null;
  }
}
