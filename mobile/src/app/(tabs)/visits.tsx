import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, EmptyState, ErrorState, Field, Pill, Screen, Skeleton } from '../../components/ui';
import { VISIT_TYPE_LABELS, type VisitSummary } from '../../lib/types';
import { useLoad } from '../../lib/useLoad';
import { type } from '../../theme';

export default function Visits() {
  const [q, setQ] = useState('');
  const { data, error, loading, reload } = useLoad<{ visits: VisitSummary[] }>(`/visits${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);

  return (
    <Screen>
      <Text style={type.largeTitle}>Visits</Text>
      <Field label="Search by patient name" value={q} onChangeText={setQ} autoCorrect={false} returnKeyType="search" />
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {loading && !data && !error ? <Skeleton /> : null}
      {data && data.visits.length === 0 ? (
        q ? (
          <EmptyState title="No match" text={`No visits for “${q.trim()}”. Check the spelling.`} />
        ) : (
          <EmptyState title="No visits yet" text="Record your first visit to see it here." action={<Button label="Record a visit" onPress={() => router.push('/(tabs)/record')} />} />
        )
      ) : null}
      {data?.visits.map((v) => (
        <Pressable key={v.id} accessibilityRole="link" onPress={() => router.push(`/visit/${v.id}`)} style={({ pressed }) => pressed && { transform: [{ scale: 0.98 }] }}>
          <Card>
            <Text style={[type.body, { fontWeight: '700' }]}>{v.patientName}</Text>
            <Text style={type.muted}>
              {v.visitDate} · {VISIT_TYPE_LABELS[v.visitType]}
            </Text>
            {v.pendingFollowUps > 0 ? <Pill text={`${v.pendingFollowUps} follow-up${v.pendingFollowUps > 1 ? 's' : ''} to do`} tone="pending" /> : null}
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
