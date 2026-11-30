import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button, Card, Field, Notice, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { LANGUAGE_LABELS } from '../../lib/types';
import { color, type } from '../../theme';

// Profile, sign out, privacy policy and in-app account deletion
// (App Store 5.1.1(v); Google Play account deletion policy).
export default function Account() {
  const { user, server, signOut, api } = useAuth();
  const [step, setStep] = useState<'idle' | 'confirm'>('idle');
  const [confirmText, setConfirmText] = useState('');
  const [reverify, setReverify] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/me/delete', { body: {} });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      // The server has revoked every session; clear this device too.
      await signOut();
    } catch (e) {
      // Deletion needs a recent sign-in (Clerk reverification, 10 minutes).
      setReverify(Boolean((e as { reverify?: boolean }).reverify));
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={type.largeTitle} accessibilityRole="header">
        Account
      </Text>

      <Card>
        <Text style={type.title}>{user?.fullName}</Text>
        <Text style={type.muted}>{user?.email}</Text>
        <Text style={type.muted}>Language: {user ? LANGUAGE_LABELS[user.language] : ''}</Text>
      </Card>

      <Button label="Privacy policy" variant="secondary" onPress={() => Linking.openURL(`${server.replace(/\/+$/, '')}/privacy`)} />
      <Button label="Sign out" variant="secondary" onPress={signOut} />

      <View style={{ gap: 10, marginTop: 16 }}>
        <Text style={type.title}>Delete account</Text>
        {step === 'idle' ? (
          <>
            <Text style={type.body}>
              Deleting your account erases your name and email, removes your sign-in, and signs you out on every device. This cannot be undone.
            </Text>
            <Button label="Delete my account" variant="danger" onPress={() => setStep('confirm')} />
          </>
        ) : (
          <Card style={{ borderColor: '#f1b7b1' }}>
            <Notice
              text="Visits you recorded are health programme records. They stay with the programme, no longer linked to your name."
              tone="warn"
            />
            <Field
              label="Type DELETE to confirm"
              value={confirmText}
              onChangeText={setConfirmText}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            {error ? <Text style={{ color: color.danger, fontSize: 15, fontWeight: '500' }}>{error}</Text> : null}
            {reverify ? <Button label="Sign in again" variant="secondary" onPress={signOut} /> : null}
            <Button label={busy ? 'Deleting…' : 'Permanently delete account'} variant="danger" disabled={busy || confirmText.trim() !== 'DELETE'} onPress={remove} />
            <Button
              label="Cancel"
              variant="secondary"
              disabled={busy}
              onPress={() => {
                setStep('idle');
                setConfirmText('');
                setError(null);
              }}
            />
          </Card>
        )}
      </View>
    </Screen>
  );
}
