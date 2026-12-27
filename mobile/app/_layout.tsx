import { AtkinsonHyperlegibleNext_400Regular } from '@expo-google-fonts/atkinson-hyperlegible-next/400Regular';
import { AtkinsonHyperlegibleNext_500Medium } from '@expo-google-fonts/atkinson-hyperlegible-next/500Medium';
import { AtkinsonHyperlegibleNext_600SemiBold } from '@expo-google-fonts/atkinson-hyperlegible-next/600SemiBold';
import { AtkinsonHyperlegibleNext_700Bold } from '@expo-google-fonts/atkinson-hyperlegible-next/700Bold';
import { Gabarito_600SemiBold } from '@expo-google-fonts/gabarito/600SemiBold';
import { Gabarito_700Bold } from '@expo-google-fonts/gabarito/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import 'react-native-reanimated';

import ThemeToggle from '@/components/ui/ThemeToggle';
import { fonts } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AppThemeProvider, useTheme } from '@/context/ThemeContext';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

// Stay on the splash screen until the fonts are loaded and we know the theme and
// whether someone is logged in.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </AppThemeProvider>
  );
}

function RootNavigator() {
  const { user, isLoading: isUserLoading } = useAuth();
  const { scheme, colors, isLoading: isThemeLoading } = useTheme();
  const [fontsLoaded, fontsError] = useFonts({
    Gabarito_600SemiBold,
    Gabarito_700Bold,
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_500Medium,
    AtkinsonHyperlegibleNext_600SemiBold,
    AtkinsonHyperlegibleNext_700Bold,
  });
  const isLoggedIn = user !== null;
  // Without the fonts the app still works, in the phone's own font.
  const isLoading = isUserLoading || isThemeLoading || !(fontsLoaded || fontsError);

  useEffect(() => {
    if (!isLoading) SplashScreen.hideAsync();
  }, [isLoading]);

  // Colours the parts the navigators draw, e.g. behind a screen sliding in.
  const navigationTheme = useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.accent,
        background: colors.pageSolid,
        card: colors.pageSolid,
        text: colors.text,
        border: colors.line,
      },
    };
  }, [scheme, colors]);

  if (isLoading) return null;

  // Logging in or out changes the guards, which moves the user to the first
  // screen they are allowed to see: the tabs, or the login screen.
  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: fonts.headingSemiBold },
          headerShadowVisible: false,
          headerBackTitle: 'Back',
          headerRight: () => <ThemeToggle />,
        }}>
        <Stack.Protected guard={isLoggedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="quiz-config" options={{ title: 'New quiz' }} />
          <Stack.Screen name="quiz" options={{ title: 'Quiz' }} />
          <Stack.Screen name="quizzes/[id]" options={{ title: 'Past quiz' }} />
        </Stack.Protected>
        <Stack.Protected guard={!isLoggedIn}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ title: 'Register' }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
