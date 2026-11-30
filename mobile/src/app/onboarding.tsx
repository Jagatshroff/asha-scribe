import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, Screen } from '../components/ui';
import { markIntroSeen } from '../lib/flow';
import { color, type } from '../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// Step 2: onboarding, in the app. Explains the three things the app does.
const PAGES: Array<{ icon: IconName; title: string; body: string }> = [
  {
    icon: 'mic-outline',
    title: 'Speak or type the visit',
    body: 'Describe the visit in English, Hindi or Kannada using your keyboard’s microphone, or type it.',
  },
  {
    icon: 'checkmark-circle-outline',
    title: 'Check before saving',
    body: 'The app fills in the patient, date and details. Nothing is saved until you check and confirm it.',
  },
  {
    icon: 'calendar-outline',
    title: 'Never miss a follow-up',
    body: 'Follow-ups from each visit appear on your home screen, with overdue ones first.',
  },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const page = PAGES[i]!;
  const last = i === PAGES.length - 1;

  // Step 3: after onboarding, sign in.
  const finish = async () => {
    await markIntroSeen();
    router.replace('/login');
  };

  return (
    <Screen>
      <Text style={type.muted} accessibilityLiveRegion="polite">
        Step {i + 1} of {PAGES.length}
      </Text>
      <Card raised>
        <Ionicons name={page.icon} size={44} color={color.brand} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={type.title} accessibilityRole="header">
          {page.title}
        </Text>
        <Text style={type.body}>{page.body}</Text>
      </Card>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {PAGES.map((_, n) => (
          <View key={n} style={{ width: n === i ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: n === i ? color.brand : color.line }} />
        ))}
      </View>
      <Button label={last ? 'Continue to sign in' : 'Next'} big onPress={last ? finish : () => setI(i + 1)} />
      {i > 0 ? <Button label="Back" variant="secondary" onPress={() => setI(i - 1)} /> : null}
    </Screen>
  );
}
