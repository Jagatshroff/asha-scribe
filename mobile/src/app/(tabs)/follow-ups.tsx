import { useState } from 'react';
import { Text } from 'react-native';
import { FollowUpItem, UndoBanner } from '../../components/FollowUpItem';
import { Chips, EmptyState, ErrorState, Screen, Skeleton } from '../../components/ui';
import type { FollowUp } from '../../lib/types';
import { useLoad, useUndo } from '../../lib/useLoad';
import { type } from '../../theme';

type Status = 'pending' | 'overdue' | 'completed' | 'all';

export default function FollowUps() {
  const [status, setStatus] = useState<Status>('pending');
  const { data, error, loading, reload } = useLoad<{ followUps: FollowUp[] }>(`/follow-ups?status=${status}`);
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
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {loading && !data && !error ? <Skeleton /> : null}
      {data && data.followUps.length === 0 ? (
        <EmptyState
          title={status === 'overdue' ? 'Nothing overdue' : status === 'completed' ? 'Nothing done yet' : 'All clear'}
          text={status === 'completed' ? 'Tasks you mark done appear here.' : 'Follow-ups from your visits appear here.'}
        />
      ) : null}
      {data?.followUps.map((f) => <FollowUpItem key={f.id} item={f} onChanged={onChanged} />)}
    </Screen>
  );
}
