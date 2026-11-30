import { useState } from 'react';
import { Text, View, Linking } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Field, Notice, Screen } from '../components/ui';
import { useAuth } from '../lib/auth';
import { afterSignInRoute } from '../lib/flow';
import { color, type } from '../theme';

export default function Login() {
  const auth = useAuth();
  const [server, setServer] = useState(auth.server);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await auth.signIn(server.trim(), email.trim(), password);
      // Step 4: home (pricing is a pending decision; see afterSignInRoute).
      router.replace(afterSignInRoute());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 24 }}>
        <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: color.brand, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 20 }}>AS</Text>
        </View>
        <View>
          <Text style={type.title}>ASHA Scribe</Text>
          <Text style={type.muted}>Visit records and follow-ups</Text>
        </View>
      </View>
      <Card>
        <Text style={type.largeTitle}>Sign in</Text>
        {error ? <Notice text={error} tone="danger" /> : null}
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" onSubmitEditing={submit} />
        <Field
          label="Server address"
          hint="On a phone, use your computer's network address, for example http://192.168.1.20:3000."
          value={server}
          onChangeText={setServer}
          autoCapitalize="none"
          keyboardType="url"
        />
        <Button label={busy ? 'Signing in…' : 'Sign in'} onPress={submit} disabled={busy} big />
      </Card>
      <Text style={[type.muted, { textAlign: 'center' }]}>Prototype. Use synthetic data only, never real patient details.</Text>
      <Text style={[type.muted, { textAlign: 'center' }]}>
        Accounts are issued by your health programme.{' '}
        <Text
          accessibilityRole="link"
          onPress={() => Linking.openURL(`${server.trim().replace(/\/+$/, '')}/privacy`)}
          style={{ color: color.brandStrong, fontWeight: '600', textDecorationLine: 'underline' }}
        >
          Privacy policy
        </Text>
      </Text>
    </Screen>
  );
}
