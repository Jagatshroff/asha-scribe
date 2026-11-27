import { useState } from 'react';
import { Text } from 'react-native';
import { FollowUpItem, UndoBanner } from '../../components/FollowUpItem';
import { Chips, Notice, Screen } from '../../components/ui';
import type { FollowUp } from '../../lib/types';
import { useLoad, useUndo } from '../../lib/useLoad';
import { type } from '../../theme';

type Status = 'pending' | 'overdue' | 'completed' | 'all';

export default function FollowUps() {
  const [status, setStatus] = useState<Status>('pending');
  const { data, error, reload } = useLoad<{ followUps: FollowUp[] }>(`/follow-ups?status=${status}`);
  const { last, onChanged, undo } = useUndo(reload);

  return (
    <Screen>
      <Text style={type.largeTitle}>Follow-ups</Text>
      <Chips
        label="Show"
        segmented
        value={status}
        onChange={setStatus}
        options={[
          { value: 'pending', label: 'To do' },
          { value: 'overdue', label: 'Overdue' },
          { value: 'completed', label: 'Done' },
          { value: 'all', label: 'All' },
        ]}
      />
      <UndoBanner item={last} onUndo={undo} />
      {error ? <Notice text={error} tone="danger" /> : null}
      {data && data.followUps.length === 0 ? <Text style={type.muted}>Nothing here.</Text> : null}
      {data?.followUps.map((f) => <FollowUpItem key={f.id} item={f} onChanged={onChanged} />)}
    </Screen>
  );
}
