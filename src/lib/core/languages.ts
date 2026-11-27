// Supported input languages. No dependencies, so client components can use it.
export const LANGUAGES = ['en-IN', 'hi-IN', 'kn-IN'] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<Language, string> = {
  'en-IN': 'English',
  'hi-IN': 'हिन्दी (Hindi)',
  'kn-IN': 'ಕನ್ನಡ (Kannada)',
};

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}
