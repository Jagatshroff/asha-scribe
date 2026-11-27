import { Text } from 'react-native';
import { useAuth } from '../lib/auth';
import { type } from '../theme';
import { Button, Card, Screen } from './ui';

// The phone app covers the ASHA worker's daily work only.
export function NotAWorker() {
  const { user, signOut } = useAuth();
  return (
    <Screen>
      <Card>
        <Text style={type.title}>Use the web app for this account</Text>
        <Text style={type.body}>
          {user?.fullName}, the phone app is for ASHA workers. Supervisor and administrator screens are in the ASHA Scribe web app.
        </Text>
        <Button label="Sign out" variant="secondary" onPress={signOut} />
      </Card>
    </Screen>
  );
}
