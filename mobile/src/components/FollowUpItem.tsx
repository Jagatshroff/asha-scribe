import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../lib/auth';
import type { FollowUp } from '../lib/types';
import { color, type } from '../theme';
import { Glass } from './Glass';
import { Button, Card, Pill } from './ui';

// One follow-up. Mark done gives a haptic tap and reports back so the screen
// can offer Undo and refresh.
export function FollowUpItem({
  item,
  showPatient = true,
  onChanged,
}: {
  item: FollowUp;
  showPatient?: boolean;
  onChanged: (change: { kind: 'completed' | 'reopened'; item: FollowUp }) => void;
}) {
  const { api } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const done = item.status === 'completed';

  const act = async (kind: 'complete' | 'reopen') => {
    setBusy(true);
    setError(null);
    try {
      await api(`/follow-ups/${item.id}/${kind}`, { method: 'POST' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onChanged({ kind: kind === 'complete' ? 'completed' : 'reopened', item });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={item.overdue ? { borderColor: '#f1b7b1', backgroundColor: '#fff8f7' } : undefined}>
      <Text style={[type.body, { fontWeight: '600' }, done && { textDecorationLine: 'line-through', color: color.muted }]}>{item.action}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Pill text={item.dueText} tone={item.dueTone} />
        {showPatient ? (
          <Pressable accessibilityRole="link" onPress={() => router.push(`/visit/${item.visitId}`)} hitSlop={10}>
            <Text style={{ color: color.brandStrong, fontWeight: '600', textDecorationLine: 'underline', fontSize: 15 }}>{item.patientName}</Text>
          </Pressable>
        ) : null}
      </View>
      {done ? (
        <Button label="Reopen" variant="secondary" onPress={() => act('reopen')} disabled={busy} />
      ) : (
        <Button label={busy ? 'Saving…' : 'Mark done'} onPress={() => act('complete')} disabled={busy} />
      )}
      {error ? <Text style={{ color: color.danger, fontSize: 15 }}>{error}</Text> : null}
    </Card>
  );
}

// "Task marked done. Undo" banner shown by the screen after a completion.
export function UndoBanner({ item, onUndo }: { item: FollowUp | null; onUndo: () => void }) {
  if (!item) return null;
  return (
    <Glass radius={18} tint="rgba(16,34,27,0.82)" style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 6 }}>
      <View accessibilityLiveRegion="polite" style={{ flex: 1 }}>
        <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Task marked done.</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={onUndo} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14 }}>
        <Text style={{ color: '#9fe3c6', fontWeight: '700', fontSize: 16 }}>Undo</Text>
      </Pressable>
    </Glass>
  );
}
