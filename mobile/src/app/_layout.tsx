import { useEffect } from 'react';
import { Platform, Text, View } from 'react-native';
import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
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

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

// Without a Clerk key the app still opens and says what is missing.
function SetupRequired() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 8, backgroundColor: color.canvas }}>
      <Text style={{ fontSize: 22, fontWeight: '700', color: color.ink }}>Sign-in isn’t configured</Text>
      <Text style={{ fontSize: 16, color: color.muted }}>
        Clerk key not set. Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY (starts with pk_) and restart the app.
      </Text>
    </View>
  );
}

export default function RootLayout() {
  if (!publishableKey?.startsWith('pk_')) return <SetupRequired />;
  return (
    <SafeAreaProvider>
      <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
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
      </ClerkProvider>
    </SafeAreaProvider>
  );
}
