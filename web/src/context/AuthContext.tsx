import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import AuthApi from "../scripts/AuthApi";
import { onUnauthorized } from "../scripts/authEvents";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_authenticated: boolean;
  profile: {
    streak: number;
    quizzes_completed: number;
    total_score: number;
  };
}

interface AuthContextValue {
  /** The logged-in user, or null when logged out. */
  user: User | null;
  /** True until the first /is_authenticated/ check has finished. */
  isLoading: boolean;
  /** Re-fetch the user from the server (e.g. after login or a quiz updates the score). */
  refreshUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "quizicular_user";
// How long saved user data is trusted before asking the server again.
// The backend updates the streak inside /is_authenticated/, so this must
// stay well under a day or streaks will stop counting.
const MAX_AGE_MS = 60 * 60 * 1000; // 1 hour

interface StoredUser {
  user: User;
  savedAt: number;
}

function loadStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredUser;
    return parsed?.user?.is_authenticated ? parsed : null;
  } catch {
    return null;
  }
}

function saveUser(user: User | null) {
  try {
    if (user) {
      const data: StoredUser = { user, savedAt: Date.now() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage unavailable (e.g. private mode): fall back to memory only.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Start with the saved user, so a refresh shows you as logged in straight away.
  const [stored] = useState(loadStoredUser);
  const [user, setUserState] = useState<User | null>(stored?.user ?? null);
  const [isLoading, setIsLoading] = useState(!stored);

  const setUser = useCallback((next: User | null) => {
    setUserState(next);
    saveUser(next);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await AuthApi.checkAuth();
      setUser(response?.is_authenticated ? response : null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [setUser]);

  // Runs once when the app loads. Only calls the server when there is no
  // saved user, or the saved data is older than MAX_AGE_MS.
  useEffect(() => {
    if (!stored || Date.now() - stored.savedAt > MAX_AGE_MS) {
      refreshUser();
    }
  }, [stored, refreshUser]);

  // If any API call says we're not logged in (e.g. the session expired while
  // saved data still existed), clear the user so the site shows logged out.
  useEffect(() => onUnauthorized(() => setUser(null)), [setUser]);

  // Keep other open tabs in sync when you log in or out in one of them.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setUserState(loadStoredUser()?.user ?? null);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      await AuthApi.login(email, password); // throws on bad credentials
      // The login response has no profile stats, so load the full user once.
      await refreshUser();
    },
    [refreshUser],
  );

  const logout = useCallback(async () => {
    try {
      await AuthApi.logout();
    } finally {
      // Clear the stored user (memory and localStorage) even if the request fails.
      setUser(null);
    }
  }, [setUser]);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, refreshUser, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
