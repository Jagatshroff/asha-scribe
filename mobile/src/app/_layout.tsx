import { useEffect } from 'react';
import { Platform } from 'react-native';
import { router, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../lib/auth';
import { color } from '../theme';

// Sends a signed-out person to sign-in from any screen, including a
// deep link or a reload, once the saved session has been checked.
// Screens a signed-out person may see: the entry flow.
const SIGNED_OUT_ROUTES = new Set(['welcome', 'onboarding', 'login']);

function SignedOutRedirect() {
  const { ready, user } = useAuth();
  const segments = useSegments();
  const first = segments[0] as string | undefined;
  useEffect(() => {
    if (ready && !user && first && !SIGNED_OUT_ROUTES.has(first)) router.replace('/login');
  }, [ready, user, first]);
  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <SignedOutRedirect />
        <Stack
          screenOptions={{
            headerTintColor: color.brandStrong,
            headerStyle: { backgroundColor: color.canvas },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: color.canvas },
            // iOS: the system's translucent material under the title.
            ...(Platform.OS === 'ios'
              ? { headerTransparent: true, headerBlurEffect: 'systemChromeMaterialLight' as const, headerLargeTitleShadowVisible: false }
              : {}),
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false, gestureEnabled: false }} />
          {/* Title gives the back button a real accessible name ("Home"), not the route group "(tabs)". */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
          <Stack.Screen name="review" options={{ title: 'Review and save' }} />
          <Stack.Screen name="visit/[id]" options={{ title: 'Visit' }} />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
