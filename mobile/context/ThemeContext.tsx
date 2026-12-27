import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

import { palettes, type Colors, type Scheme } from '@/constants/theme';

interface ThemeContextValue {
  scheme: Scheme;
  colors: Colors;
  /** True until the saved choice has been read from the phone. */
  isLoading: boolean;
  setScheme: (scheme: Scheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// The same key the web app uses.
const STORAGE_KEY = 'quizicular_theme';

/** Keeps the parts the system draws (keyboards, alerts, menus) in the same mode. */
function applyToSystem(scheme: Scheme) {
  // Not available on web.
  if (Platform.OS !== 'web') Appearance.setColorScheme(scheme);
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  // Null until the user picks a theme; until then, follow their phone.
  const [choice, setChoice] = useState<Scheme | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved !== 'light' && saved !== 'dark') return;
        setChoice(saved);
        applyToSystem(saved);
      })
      .catch(() => {}) // Storage unavailable: follow the phone.
      .finally(() => setIsLoading(false));
  }, []);

  const setScheme = useCallback((next: Scheme) => {
    setChoice(next);
    applyToSystem(next);
    // If this fails, the choice still applies until the app is closed.
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const scheme: Scheme = choice ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const value = useMemo(
    () => ({ scheme, colors: palettes[scheme], isLoading, setScheme }),
    [scheme, isLoading, setScheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside <AppThemeProvider>');
  }
  return context;
}

/**
 * Like StyleSheet.create, but with the theme's colours. Returns a hook that
 * gives the styles for the current mode:
 *
 *   const useStyles = createThemedStyles((colors) => StyleSheet.create({ ... }));
 */
export function createThemedStyles<T>(create: (colors: Colors) => T) {
  const styles = { light: create(palettes.light), dark: create(palettes.dark) };
  return function useThemedStyles() {
    return styles[useTheme().scheme];
  };
}
