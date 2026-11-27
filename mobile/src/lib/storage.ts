import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// On phones the sign-in token lives in the encrypted keychain (iOS) or
// keystore (Android). expo-secure-store has no web version, so the web build
// (used only for testing) keeps it in sessionStorage, which is cleared when
// the tab closes.
const web = Platform.OS === 'web';

export async function getItem(key: string): Promise<string | null> {
  if (web) return globalThis.sessionStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  if (web) {
    globalThis.sessionStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function deleteItem(key: string): Promise<void> {
  if (web) {
    globalThis.sessionStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
