import { Tabs } from 'expo-router';
import { View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '../../components/Glass';
import { NotAWorker } from '../../components/NotAWorker';
import { useAuth } from '../../lib/auth';
import { color } from '../../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (name: IconName) => ({ focused }: { focused: boolean }) => <Ionicons name={name} size={24} color={focused ? color.brandStrong : color.muted} />;

export default function TabsLayout() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  if (user && user.role !== 'asha_worker') return <NotAWorker />;

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        safeAreaInsets={{ bottom: 0 }}
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: color.brandStrong,
          tabBarInactiveTintColor: color.muted,
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
          // Web only: a floating glass capsule. iOS and Android use the system tab
          // bars in _layout.tsx.
          tabBarStyle: {
            position: 'absolute',
            marginHorizontal: 16,
            bottom: Math.max(insets.bottom, 12),
            height: 66,
            paddingTop: 6,
            paddingBottom: 8,
            borderRadius: 33,
            borderTopWidth: 0,
            backgroundColor: 'transparent',
            elevation: 0,
          },
          tabBarBackground: () => <Glass radius={33} interactive tint="rgba(255,255,255,0.82)" style={StyleSheet.absoluteFill} />,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home-outline') }} />
        <Tabs.Screen name="record" options={{ title: 'Record', tabBarIcon: icon('mic-outline') }} />
        <Tabs.Screen name="visits" options={{ title: 'Visits', tabBarIcon: icon('list-outline') }} />
        <Tabs.Screen name="follow-ups" options={{ title: 'Follow-ups', tabBarIcon: icon('checkmark-done-outline') }} />
        <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('person-circle-outline') }} />
      </Tabs>
    </View>
  );
}
