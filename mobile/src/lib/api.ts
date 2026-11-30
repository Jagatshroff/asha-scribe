// Small client for the ASHA Scribe API. The server address comes from
// EXPO_PUBLIC_API_URL, and can be changed on the sign-in screen (a phone
// must use the computer's network address, not localhost).

export const DEFAULT_SERVER = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;
  // Set when the server needs a recent sign-in before a sensitive action.
  reverify?: boolean;
  constructor(status: number, message: string, fieldErrors?: Record<string, string>, reverify?: boolean) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.reverify = reverify;
  }
}

export async function request<T>(
  server: string,
  path: string,
  opts: { token?: string | null; method?: 'GET' | 'POST'; body?: unknown } = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${server.replace(/\/+$/, '')}/api/v1${path}`, {
      method: opts.method ?? (opts.body !== undefined ? 'POST' : 'GET'),
      headers: {
        Accept: 'application/json',
        ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and the server address.');
  }
  const data = (await res.json().catch(() => null)) as { error?: string; fieldErrors?: Record<string, string>; reverify?: boolean } | null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Something went wrong. Try again.', data?.fieldErrors, data?.reverify);
  return data as T;
}
