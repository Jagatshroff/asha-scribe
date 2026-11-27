import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FollowUpItem, UndoBanner } from '../../components/FollowUpItem';
import { Button, Card, Notice, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import type { Dashboard } from '../../lib/types';
import { VISIT_TYPE_LABELS } from '../../lib/types';
import { useLoad, useUndo } from '../../lib/useLoad';
import { color, type } from '../../theme';

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <Card raised style={{ flexBasis: '47%', flexGrow: 1 }}>
      <Text style={type.muted}>{label}</Text>
      <Text style={{ fontSize: 34, fontWeight: '700', color: value > 0 && tone ? tone : color.ink }}>{value}</Text>
    </Card>
  );
}

export default function Home() {
  const { user, signOut } = useAuth();
  const { data, error, reload } = useLoad<Dashboard>('/dashboard');
  const { last, onChanged, undo } = useUndo(reload);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={type.muted}>{data?.today ?? ''}</Text>
          <Text style={type.largeTitle}>Hello, {user?.fullName.split(' ')[0]}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Sign out" onPress={signOut} style={{ minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="log-out-outline" size={26} color={color.brandStrong} />
        </Pressable>
      </View>

      <Button label="Record a visit" big icon={<Ionicons name="mic" size={24} color="#fff" />} onPress={() => router.push('/(tabs)/record')} />

      {error ? <Notice text={error} tone="danger" /> : null}
      <UndoBanner item={last} onUndo={undo} />

      {data ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <Stat label="Visits today" value={data.visitsToday} tone={color.brandStrong} />
            <Stat label="Follow-ups to do" value={data.pending} tone={color.warn} />
            <Stat label="Overdue" value={data.overdue} tone={color.danger} />
            <Stat label="All visits" value={data.totalVisits} />
          </View>

          {data.overdueItems.length > 0 ? (
            <View style={{ gap: 10 }}>
              <Text style={[type.title, { color: color.danger }]}>Overdue</Text>
              {data.overdueItems.map((f) => (
                <FollowUpItem key={f.id} item={f} onChanged={onChanged} />
              ))}
            </View>
          ) : null}

          <View style={{ gap: 10 }}>
            <Text style={type.title}>Coming up in the next 7 days</Text>
            {data.upcoming.length === 0 ? (
              <Text style={type.muted}>Nothing due in the next 7 days.</Text>
            ) : (
              data.upcoming.map((f) => <FollowUpItem key={f.id} item={f} onChanged={onChanged} />)
            )}
          </View>

          <View style={{ gap: 10 }}>
            <Text style={type.title}>Recent visits</Text>
            {data.recentVisits.length === 0 ? (
              <Text style={type.muted}>No visits yet. Tap “Record a visit” to start.</Text>
            ) : (
              data.recentVisits.map((v) => (
                <Pressable key={v.id} accessibilityRole="link" onPress={() => router.push(`/visit/${v.id}`)} style={({ pressed }) => pressed && { transform: [{ scale: 0.98 }] }}>
                  <Card>
                    <Text style={[type.body, { fontWeight: '700' }]}>{v.patientName}</Text>
                    <Text style={type.muted}>
                      {v.visitDate} · {VISIT_TYPE_LABELS[v.visitType]}
                    </Text>
                  </Card>
                </Pressable>
              ))
            )}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
