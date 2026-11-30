import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../lib/auth';
import { introSeen } from '../lib/flow';
import { color } from '../theme';

// Launch router. First launch: welcome. Later launches: sign-in, or home
// when the saved session is still valid.
export default function Start() {
  const { ready, user } = useAuth();
  const [intro, setIntro] = useState<boolean | null>(null);
  useEffect(() => {
    introSeen().then(setIntro);
  }, []);
  useEffect(() => {
    if (!ready || intro === null) return;
    if (user) router.replace('/(tabs)');
    else router.replace(intro ? '/login' : '/welcome');
  }, [ready, user, intro]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.canvas }}>
      <ActivityIndicator color={color.brand} accessibilityLabel="Loading" />
    </View>
  );
}
