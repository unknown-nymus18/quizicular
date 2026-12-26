import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Appearance, Platform } from 'react-native';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '@/context/AuthContext';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

// Stay on the splash screen until we know whether someone is logged in.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const { user, isLoading } = useAuth();
  const isLoggedIn = user !== null;

  useEffect(() => {
    if (isLoading) return;
    SplashScreen.hideAsync();
    // The splash screen follows the phone's light/dark setting, but the screens
    // are light only, so keep keyboards and alerts light too. Remove this once
    // the screens support dark mode. (Not available on web.)
    if (Platform.OS !== 'web') Appearance.setColorScheme('light');
  }, [isLoading]);

  if (isLoading) return null;

  // Logging in or out changes the guards, which moves the user to the first
  // screen they are allowed to see: the tabs, or the login screen.
  return (
    <Stack screenOptions={{ headerTintColor: 'black', headerBackTitle: 'Back' }}>
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="quiz-config" options={{ title: 'New quiz' }} />
        <Stack.Screen name="quiz" options={{ title: 'Quiz' }} />
      </Stack.Protected>
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: 'Register' }} />
      </Stack.Protected>
    </Stack>
  );
}
