import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, Chips, Field, Notice, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { reviewStore } from '../../lib/draft';
import { LANGUAGE_LABELS, type Extraction, type Language } from '../../lib/types';
import { color, type } from '../../theme';

const EXAMPLE =
  'Today I visited Lakshmi. She is seven months pregnant. Her next antenatal check-up is due next week. I need to follow up with her on Monday.';

export default function Record() {
  const { api, user } = useAuth();
  const [language, setLanguage] = useState<Language>(user?.language ?? 'en-IN');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ extraction: Extraction; today: string }>('/extract', { body: { text, language } });
      reviewStore.set({ extraction: r.extraction, transcript: text, language, today: r.today });
      router.push('/review');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={type.largeTitle}>Record a visit</Text>
      <Text style={type.muted}>Speak or type what happened. You check everything before it is saved.</Text>

      <Chips
        label="Language you will speak"
        segmented
        value={language}
        onChange={setLanguage}
        options={(Object.keys(LANGUAGE_LABELS) as Language[]).map((l) => ({ value: l, label: LANGUAGE_LABELS[l] }))}
      />

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="mic-circle" size={34} color={color.brand} />
          <Text style={[type.body, { flex: 1 }]}>
            To speak, tap the box below, then tap the <Text style={{ fontWeight: '700' }}>microphone on your keyboard</Text>. Your phone
            turns speech into text. Choose a Hindi or Kannada keyboard to speak those languages.
          </Text>
        </View>
      </Card>

      <Field
        label="Visit description"
        hint="Correct any word before you continue. Use made-up details only."
        value={text}
        onChangeText={setText}
        multiline
        placeholder={`For example: ${EXAMPLE}`}
        maxLength={10000}
      />
      {!text ? (
        <Pressable accessibilityRole="button" onPress={() => setText(EXAMPLE)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ color: color.brandStrong, fontWeight: '600', textDecorationLine: 'underline', fontSize: 16 }}>Fill in the example (synthetic)</Text>
        </Pressable>
      ) : null}
      {text.trim().length > 0 && text.trim().length < 3 ? <Text style={type.muted}>Add a few more words to continue.</Text> : null}
      {error ? <Notice text={error} tone="danger" /> : null}

      <Button label={busy ? 'Reading the description…' : 'Continue to review'} onPress={next} disabled={busy || text.trim().length < 3} big />
    </Screen>
  );
}
