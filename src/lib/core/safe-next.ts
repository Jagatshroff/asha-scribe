// Validates a post-sign-in redirect target. Only same-site paths are
// allowed. Browsers treat "\" as "/", so "/\evil.example" would become the
// protocol-relative "//evil.example"; parsing against a fixed origin and
// comparing origins catches that and every other variant.
const BASE = 'http://asha-scribe.invalid';

export function safeNext(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048 || !value.startsWith('/')) return null;
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return null;
  let url: URL;
  try {
    url = new URL(value, BASE);
  } catch {
    return null;
  }
  if (url.origin !== BASE) return null;
  return url.pathname + url.search + url.hash;
}
