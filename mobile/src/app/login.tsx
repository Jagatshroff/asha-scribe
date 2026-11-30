import { useEffect, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth as useClerkAuth, useSignIn } from '@clerk/expo';
import { Button, Card, Field, Notice, Screen } from '../components/ui';
import { useAuth } from '../lib/auth';
import { afterSignInRoute } from '../lib/flow';
import { color, type } from '../theme';

const message = (e: unknown) =>
  (e as { longMessage?: string; message?: string })?.longMessage ??
  (e as { message?: string })?.message ??
  'Sign-in failed. Check your connection and try again.';

// Step 3 of the entry flow. Clerk checks the password; on a new device it
// also asks for a code sent to the person's email.
export default function Login() {
  const auth = useAuth();
  const { isSignedIn } = useClerkAuth();
  const { signIn } = useSignIn();
  const [server, setServer] = useState(auth.server);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'password' | 'code'>('password');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setServer(auth.server), [auth.server]);

  // Signed in with Clerk and an active ASHA Scribe account: go home.
  useEffect(() => {
    if (auth.ready && isSignedIn && auth.user) router.replace(afterSignInRoute());
  }, [auth.ready, isSignedIn, auth.user]);

  const finish = async () => {
    const { error: e } = await signIn.finalize();
    if (e) throw e;
    // AuthProvider loads the account; the effect above navigates.
  };

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await auth.setServer(server.trim());
      const { error: e } = await signIn.password({ identifier: email.trim(), password });
      if (e) throw e;
      if (signIn.status === 'complete') await finish();
      else if (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor') {
        const { error: sendError } = await signIn.mfa.sendEmailCode();
        if (sendError) throw sendError;
        setStep('code');
      } else throw new Error('This account needs a sign-in step the app does not support yet.');
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setError(null);
    setBusy(true);
    try {
      const { error: e } = await signIn.mfa.verifyEmailCode({ code: code.trim() });
      if (e) throw e;
      await finish();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  const unavailable = auth.ready && isSignedIn && !auth.user;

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

      {unavailable ? (
        <Card>
          <Text style={type.title}>This account can’t use ASHA Scribe</Text>
          <Text style={type.body}>
            Your sign-in worked, but there is no active ASHA Scribe account for it, or the server could not be reached. Ask
            your administrator.
          </Text>
          <Button label="Sign out" variant="secondary" onPress={auth.signOut} />
        </Card>
      ) : step === 'code' ? (
        <Card>
          <Text style={type.largeTitle}>Check your email</Text>
          <Text style={type.body}>You’re signing in on a new device. Enter the 6-digit code we sent to {email.trim()}.</Text>
          {error ? <Notice text={error} tone="danger" /> : null}
          <Field label="Code" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} onSubmitEditing={verify} />
          <Button label={busy ? 'Checking…' : 'Continue'} onPress={verify} disabled={busy || code.trim().length < 6} big />
          <Button label="Back" variant="secondary" onPress={() => { setStep('password'); setCode(''); setError(null); }} disabled={busy} />
        </Card>
      ) : (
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
      )}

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
