import { useMemo, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Crypto from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { Button, Card, Chips, Field, Notice, Screen } from '../components/ui';
import { useAuth } from '../lib/auth';
import { blockingProblems, buildDraft, key, reviewStore, toPayload, type Draft, type DraftFollowUp } from '../lib/draft';
import { VISIT_TYPE_LABELS, type VisitType } from '../lib/types';
import { color, type } from '../theme';

export default function Review() {
  const pending = reviewStore.get();
  const { api } = useAuth();
  const [draft, setDraft] = useState<Draft | null>(() => (pending ? buildDraft(pending.extraction, pending.transcript) : null));
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestId] = useState(() => Crypto.randomUUID());
  const problems = useMemo(() => (draft ? blockingProblems(draft) : []), [draft]);

  if (!pending || !draft) {
    return (
      <Screen>
        <Notice text="Nothing to review. Record a visit first." />
        <Button label="Record a visit" onPress={() => router.replace('/(tabs)/record')} />
      </Screen>
    );
  }

  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
  const setFu = (k: string, patch: Partial<DraftFollowUp>) =>
    set({ followUps: draft.followUps.map((f) => (f.key === k ? { ...f, ...patch } : f)) });

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ visitId: string }>('/visits', {
        body: toPayload(draft, { clientRequestId: requestId, transcript: pending.transcript, language: pending.language, confirmed }),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      reviewStore.clear();
      router.replace(`/visit/${r.visitId}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const notes = pending.extraction.reviewNotes;

  return (
    <Screen>
      <Text style={type.muted}>Check each field. Nothing is saved until you confirm.</Text>
      {notes.map((n) => (
        <Notice key={n} text={n} />
      ))}

      <Field label="Patient name" value={draft.patientName} onChangeText={(v) => set({ patientName: v })} />

      {draft.visitDateCandidates.length > 1 ? (
        <Chips
          label="Which day was the visit?"
          value={draft.visitDate}
          onChange={(v) => set({ visitDate: v })}
          options={draft.visitDateCandidates.map((d) => ({ value: d, label: d }))}
        />
      ) : null}
      <Field label="Visit date (YYYY-MM-DD)" value={draft.visitDate} onChangeText={(v) => set({ visitDate: v })} />

      <Chips
        label="Type of visit"
        value={draft.visitType}
        onChange={(v: VisitType) => set({ visitType: v })}
        options={(Object.keys(VISIT_TYPE_LABELS) as VisitType[]).map((v) => ({ value: v, label: VISIT_TYPE_LABELS[v] }))}
      />

      <View style={{ gap: 10 }}>
        <Text style={type.title}>What was reported</Text>
        {draft.facts.length === 0 ? <Text style={type.muted}>No details were picked out. Add any you need.</Text> : null}
        {draft.facts.map((f) => (
          <Card key={f.key}>
            <Field label="Detail" value={f.label} onChangeText={(v) => set({ facts: draft.facts.map((x) => (x.key === f.key ? { ...x, label: v } : x)) })} />
            <Field label="Value" value={f.value} onChangeText={(v) => set({ facts: draft.facts.map((x) => (x.key === f.key ? { ...x, value: v } : x)) })} />
            <Chips
              label="Source"
              value={f.basis}
              onChange={(b) => set({ facts: draft.facts.map((x) => (x.key === f.key ? { ...x, basis: b } : x)) })}
              options={[
                { value: 'reported', label: 'Reported by family' },
                { value: 'confirmed', label: 'I confirmed it' },
              ]}
            />
            <Button label="Remove" variant="danger" onPress={() => set({ facts: draft.facts.filter((x) => x.key !== f.key) })} />
          </Card>
        ))}
        <Button
          label="Add a detail"
          variant="secondary"
          onPress={() => set({ facts: [...draft.facts, { key: key('f'), label: '', value: '', basis: 'reported' }] })}
        />
      </View>

      <View style={{ gap: 10 }}>
        <Text style={type.title}>Follow-ups</Text>
        {draft.followUps.map((f) => (
          <Card key={f.key}>
            {f.origin === 'suggested' ? <Text style={type.muted}>Suggested from the description. Remove it if not needed.</Text> : null}
            <Field label="Task" value={f.action} onChangeText={(v) => setFu(f.key, { action: v })} />
            {f.hint ? <Notice text={f.hint.reason} /> : null}
            {f.hint?.kind === 'ambiguous' ? (
              <Chips
                label="Choose the date"
                value={f.dueDate}
                onChange={(d) => setFu(f.key, { dueDate: d })}
                options={f.hint.candidates.map((d) => ({ value: d, label: d }))}
              />
            ) : null}
            <Field label="Due date (YYYY-MM-DD)" value={f.dueDate} onChangeText={(v) => setFu(f.key, { dueDate: v })} placeholder="No date" />
            {f.hint && !f.dueDate ? (
              <Pressable accessibilityRole="button" onPress={() => setFu(f.key, { hint: null })} style={{ minHeight: 48, justifyContent: 'center' }}>
                <Text style={{ color: color.brandStrong, fontWeight: '600', textDecorationLine: 'underline', fontSize: 16 }}>Save without a date</Text>
              </Pressable>
            ) : null}
            <Button label="Remove" variant="danger" onPress={() => set({ followUps: draft.followUps.filter((x) => x.key !== f.key) })} />
          </Card>
        ))}
        <Button
          label="Add a follow-up"
          variant="secondary"
          onPress={() => set({ followUps: [...draft.followUps, { key: key('u'), action: '', dueDate: '', hint: null, evidence: '', origin: 'added' }] })}
        />
      </View>

      <Field label="Notes" value={draft.notes} onChangeText={(v) => set({ notes: v })} multiline />

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text style={[type.body, { flex: 1 }]}>I have checked these details and they match what I was told.</Text>
          <Switch value={confirmed} onValueChange={setConfirmed} accessibilityLabel="I have checked these details" trackColor={{ true: color.brand }} />
        </View>
      </Card>

      {problems.map((p) => (
        <Text key={p} style={{ color: color.danger, fontSize: 15, fontWeight: '500' }}>
          {p}
        </Text>
      ))}
      {error ? <Notice text={error} tone="danger" /> : null}
      <Button label={busy ? 'Saving…' : 'Save visit'} big onPress={save} disabled={busy || !confirmed || problems.length > 0} />
    </Screen>
  );
}
