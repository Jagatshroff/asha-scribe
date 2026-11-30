import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Screen } from '../components/ui';
import { color, type } from '../theme';

// Step 1: shown on first launch.
export default function Welcome() {
  return (
    <Screen>
      <View style={{ gap: 20, marginTop: 72, alignItems: 'flex-start' }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: color.brand, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 28 }}>AS</Text>
        </View>
        <Text style={type.largeTitle} accessibilityRole="header">
          Welcome to ASHA Scribe
        </Text>
        <Text style={[type.body, { fontSize: 19, lineHeight: 27 }]}>
          Record home visits by speaking, check the details, and keep track of every follow-up.
        </Text>
      </View>
      <View style={{ marginTop: 32 }}>
        {/* Step 2: Next goes to onboarding. */}
        <Button label="Next" big onPress={() => router.push('/onboarding')} />
      </View>
    </Screen>
  );
}
