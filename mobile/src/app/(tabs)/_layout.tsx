import { NativeTabs } from 'expo-router/native-tabs';
import { NotAWorker } from '../../components/NotAWorker';
import { useAuth } from '../../lib/auth';
import { color } from '../../theme';

// iOS and Android: the system tab bars.
// - iOS 26+: Liquid Glass tab bar that shrinks while scrolling down.
// - Android: Material 3 navigation bar with the active indicator pill.
// Web uses _layout.web.tsx.
export default function TabsLayout() {
  const { user } = useAuth();
  if (user && user.role !== 'asha_worker') return <NotAWorker />;

  return (
    <NativeTabs
      tintColor={color.brandStrong}
      minimizeBehavior="onScrollDown"
      labelVisibilityMode="labeled"
      indicatorColor={color.brandSoft}
      rippleColor={color.brandSoft}
      labelStyle={{ default: { color: color.muted }, selected: { color: color.brandStrong } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="record">
        <NativeTabs.Trigger.Icon sf={{ default: 'mic', selected: 'mic.fill' }} md="mic" />
        <NativeTabs.Trigger.Label>Record</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="visits">
        <NativeTabs.Trigger.Icon sf="list.bullet" md="list" />
        <NativeTabs.Trigger.Label>Visits</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="follow-ups">
        <NativeTabs.Trigger.Icon sf={{ default: 'checklist', selected: 'checklist.checked' }} md="task_alt" />
        <NativeTabs.Trigger.Label>Follow-ups</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" />
        <NativeTabs.Trigger.Label>Account</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
