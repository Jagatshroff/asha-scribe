import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../lib/auth';
import { color } from '../theme';

// Sends the person to sign-in or to their dashboard once the saved
// session has been checked with the server.
export default function Start() {
  const { ready, user } = useAuth();
  useEffect(() => {
    if (!ready) return;
    router.replace(user ? '/(tabs)' : '/login');
  }, [ready, user]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.canvas }}>
      <ActivityIndicator color={color.brand} accessibilityLabel="Loading" />
    </View>
  );
}
