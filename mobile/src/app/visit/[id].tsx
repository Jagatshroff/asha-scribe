import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FollowUpItem, UndoBanner } from '../../components/FollowUpItem';
import { Card, ErrorState, Pill, Screen, Skeleton } from '../../components/ui';
import { VISIT_TYPE_LABELS, type VisitDetail } from '../../lib/types';
import { useLoad, useUndo } from '../../lib/useLoad';
import { type } from '../../theme';

export default function Visit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, loading, reload } = useLoad<{ visit: VisitDetail }>(`/visits/${encodeURIComponent(id)}`);
  const { last, onChanged, undo } = useUndo(reload);
  const v = data?.visit;

  return (
    <Screen>
      {error && !data ? <ErrorState message={error} onRetry={reload} /> : null}
      {loading && !data && !error ? <Skeleton rows={2} /> : null}
      {v ? (
        <>
          <View>
            <Text style={type.largeTitle}>{v.patientName}</Text>
            <Text style={type.muted}>
              {v.visitDate} · {VISIT_TYPE_LABELS[v.visitType]}
            </Text>
          </View>
          <UndoBanner item={last} onUndo={undo} />
          <View style={{ gap: 10 }}>
            <Text style={type.title}>Follow-ups</Text>
            {v.followUps.length === 0 ? <Text style={type.muted}>No follow-ups.</Text> : null}
            {v.followUps.map((f) => (
              <FollowUpItem key={f.id} item={f} showPatient={false} onChanged={onChanged} />
            ))}
          </View>
          <View style={{ gap: 10 }}>
            <Text style={type.title}>Details</Text>
            {v.facts.length === 0 ? <Text style={type.muted}>No details recorded.</Text> : null}
            {v.facts.map((f, i) => (
              <Card key={i}>
                <Text style={type.muted}>{f.label}</Text>
                <Text style={type.body}>{f.value}</Text>
                <Pill text={f.basis === 'confirmed' ? 'Confirmed by ASHA' : 'Reported by family'} tone={f.basis === 'confirmed' ? 'done' : 'neutral'} />
              </Card>
            ))}
          </View>
          {v.notes ? (
            <Card>
              <Text style={type.label}>Notes</Text>
              <Text style={type.body}>{v.notes}</Text>
            </Card>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
