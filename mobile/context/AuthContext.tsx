import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import AuthApi, { type RegisterRequest, type User } from '@/scripts/AuthApi';
import { onUnauthorized } from '@/scripts/authEvents';

interface AuthContextValue {
  /** The logged-in user, or null when logged out. */
  user: User | null;
  /** True until the saved login has been read from the phone. */
  isLoading: boolean;
  /** Re-fetch the user from the server (e.g. after a quiz updates the score). */
  refreshUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (details: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'quizicular_user';
// How long saved user data is trusted before asking the server again.
// The backend updates the streak inside /is_authenticated/, so this must
// stay well under a day or streaks will stop counting.
const MAX_AGE_MS = 60 * 60 * 1000; // 1 hour

interface StoredUser {
  user: User;
  savedAt: number;
}

async function loadStoredUser(): Promise<StoredUser | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as StoredUser) : null;
    return parsed?.user?.is_authenticated ? parsed : null;
  } catch {
    return null;
  }
}

async function saveUser(user: User | null) {
  try {
    if (user) {
      const data: StoredUser = { user, savedAt: Date.now() };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage unavailable: fall back to memory only.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const savedAt = useRef(0);

  const setUser = useCallback((next: User | null) => {
    savedAt.current = Date.now();
    setUserState(next);
    saveUser(next);
  }, []);

  const loadUser = useCallback(async () => {
    const response = await AuthApi.checkAuth();
    setUser(response.is_authenticated ? response : null);
  }, [setUser]);

  const refreshUser = useCallback(async () => {
    try {
      await loadUser();
    } catch {
      // Offline or server trouble: keep showing the user we already have.
    }
  }, [loadUser]);

  // When the app starts, use the saved user straight away and only call the
  // server when the saved data is old. No saved user means logged out.
  useEffect(() => {
    async function start() {
      const stored = await loadStoredUser();
      if (stored) {
        savedAt.current = stored.savedAt;
        setUserState(stored.user);
      }
      setIsLoading(false);
      if (stored && Date.now() - stored.savedAt > MAX_AGE_MS) refreshUser();
    }
    start();
  }, [refreshUser]);

  // Phones keep apps in memory for days, so also check when the app is reopened.
  const isLoggedIn = user !== null;
  useEffect(() => {
    if (!isLoggedIn) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - savedAt.current > MAX_AGE_MS) {
        refreshUser();
      }
    });
    return () => subscription.remove();
  }, [isLoggedIn, refreshUser]);

  // If any API call says we're not logged in, go back to the login screen.
  useEffect(() => onUnauthorized(() => setUser(null)), [setUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      await AuthApi.login(email, password); // throws on bad credentials
      // The login response has no profile stats, so load the full user once.
      await loadUser();
    },
    [loadUser]
  );

  const register = useCallback(
    async (details: RegisterRequest) => {
      await AuthApi.register(details); // the backend also logs the new user in
      await loadUser();
    },
    [loadUser]
  );

  const logout = useCallback(async () => {
    try {
      await AuthApi.logout();
    } finally {
      // Clear the stored user even if the request fails.
      setUser(null);
    }
  }, [setUser]);

  return (
    <AuthContext.Provider value={{ user, isLoading, refreshUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
