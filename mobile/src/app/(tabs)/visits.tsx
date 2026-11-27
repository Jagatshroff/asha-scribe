import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { Card, Field, Notice, Pill, Screen } from '../../components/ui';
import { VISIT_TYPE_LABELS, type VisitSummary } from '../../lib/types';
import { useLoad } from '../../lib/useLoad';
import { type } from '../../theme';

export default function Visits() {
  const [q, setQ] = useState('');
  const { data, error } = useLoad<{ visits: VisitSummary[] }>(`/visits${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);

  return (
    <Screen>
      <Text style={type.largeTitle}>Visits</Text>
      <Field label="Search by patient name" value={q} onChangeText={setQ} autoCorrect={false} returnKeyType="search" />
      {error ? <Notice text={error} tone="danger" /> : null}
      {data && data.visits.length === 0 ? <Text style={type.muted}>{q ? 'No visits match that name.' : 'No visits yet.'}</Text> : null}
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
