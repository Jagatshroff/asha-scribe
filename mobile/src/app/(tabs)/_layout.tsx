import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { color, type } from '../../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (name: IconName) => ({ focused }: { focused: boolean }) => <Ionicons name={name} size={24} color={focused ? color.brandStrong : color.muted} />;

export default function TabsLayout() {
  const { user, signOut } = useAuth();

  // The phone app covers the ASHA worker's daily work only.
  if (user && user.role !== 'asha_worker') {
    return (
      <Screen>
        <Card>
          <Text style={type.title}>Use the web app for this account</Text>
          <Text style={type.body}>
            {user.fullName}, the phone app is for ASHA workers. Supervisor and administrator screens are in the ASHA Scribe web
            app.
          </Text>
          <Button label="Sign out" variant="secondary" onPress={signOut} />
        </Card>
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: color.brandStrong,
          tabBarInactiveTintColor: color.muted,
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
          tabBarStyle: { minHeight: 60, backgroundColor: 'rgba(255,255,255,0.96)' },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home-outline') }} />
        <Tabs.Screen name="record" options={{ title: 'Record', tabBarIcon: icon('mic-outline') }} />
        <Tabs.Screen name="visits" options={{ title: 'Visits', tabBarIcon: icon('list-outline') }} />
        <Tabs.Screen name="follow-ups" options={{ title: 'Follow-ups', tabBarIcon: icon('checkmark-done-outline') }} />
      </Tabs>
    </View>
  );
}
