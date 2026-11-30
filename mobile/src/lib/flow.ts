// The app's entry flow, in order:
//   1. Welcome screen (first launch)
//   2. Next -> onboarding, in the app
//   3. Sign in
//   (Pricing: PENDING decision, not implemented. See afterSignInRoute.)
//   4. Home and the rest of the app
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const INTRO_KEY = 'asha.introSeen';

// Whether the welcome and onboarding screens have been completed on this
// device. Not secret, so on web it lives in localStorage and survives
// closing the tab (unlike the sign-in token).
export async function introSeen(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(INTRO_KEY) === '1';
    return (await SecureStore.getItemAsync(INTRO_KEY)) === '1';
  } catch {
    return false;
  }
}

export async function markIntroSeen(): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(INTRO_KEY, '1');
    else await SecureStore.setItemAsync(INTRO_KEY, '1');
  } catch {
    // If the flag cannot be stored, the worst case is seeing the intro again.
  }
}

// Where to go after a successful sign-in.
//
// PENDING DECISION: pricing page. Whether a pricing screen sits between
// sign-in and home is undecided. No pricing screen, route or check exists.
// If it is approved, this is the single place to insert it.
export function afterSignInRoute(): '/(tabs)' {
  return '/(tabs)';
}
