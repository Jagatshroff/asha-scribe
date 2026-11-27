'use client';

import { useCallback } from 'react';
import { Icon } from '@/components/Icon.tsx';
import { PROBLEM_TEXT, useSpeechRecognition } from '@/components/useSpeechRecognition.ts';
import { LANGUAGES, LANGUAGE_LABELS, type Language } from '@/lib/core/languages.ts';

type Props = {
  language: Language;
  onLanguage: (lang: Language) => void;
  text: string;
  onText: (updater: (prev: string) => string) => void;
  onVoiceUsed: () => void;
  onContinue: () => void;
  busy: boolean;
  error: string | null;
};

const EXAMPLE =
  'Today I visited Lakshmi. She is seven months pregnant. Her next antenatal check-up is due next week. I need to follow up with her on Monday.';

export function DescribeStep({ language, onLanguage, text, onText, onVoiceUsed, onContinue, busy, error }: Props) {
  const appendSpeech = useCallback(
    (piece: string) => {
      onVoiceUsed();
      onText((prev) => (prev.trim() ? `${prev.trimEnd()} ${piece}` : piece));
    },
    [onText, onVoiceUsed],
  );
  const speech = useSpeechRecognition(language, appendSpeech);
  const listening = speech.status === 'recording' || speech.status === 'starting';
  const canUseMic = speech.status !== 'checking' && speech.problem !== 'unsupported';

  const statusLine = (() => {
    switch (speech.status) {
      case 'checking':
        return 'Checking voice input…';
      case 'ready':
        return 'Tap the microphone and describe the visit in your own words.';
      case 'starting':
        return 'Starting the microphone…';
      case 'recording':
        return 'Listening. Speak naturally. Tap again to stop.';
      case 'processing':
        return 'Finishing…';
      case 'done':
        return 'Done. Check the text below and correct anything that is wrong.';
      case 'error':
        return speech.problem ? PROBLEM_TEXT[speech.problem] : PROBLEM_TEXT.failed;
    }
  })();

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="language" className="field-label">
          Language you will speak
        </label>
        <select
          id="language"
          className="input sm:max-w-xs"
          value={language}
          disabled={listening}
          onChange={(e) => onLanguage(e.target.value as Language)}
        >
          {LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_LABELS[code]}
            </option>
          ))}
        </select>
      </div>

      <div className="card flex flex-col items-center gap-4 text-center">
        <button
          type="button"
          onClick={listening ? speech.stop : speech.start}
          disabled={!canUseMic || speech.status === 'processing'}
          aria-pressed={listening}
          aria-label={listening ? 'Stop recording' : 'Start recording'}
          className={`flex h-28 w-28 items-center justify-center rounded-full text-white shadow-md transition-[transform,background-color] duration-100 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 ${
            listening ? 'bg-danger' : 'bg-brand hover:bg-brand-strong'
          }`}
        >
          <Icon name={listening ? 'stop' : 'mic'} size={44} />
        </button>
        <p
          role="status"
          aria-live="polite"
          className={`max-w-md font-semibold ${speech.status === 'error' ? 'text-danger' : listening ? 'text-danger' : 'text-ink'}`}
        >
          {listening && (
            <span aria-hidden="true" className="mr-2 inline-block h-3 w-3 animate-pulse rounded-full bg-danger align-middle" />
          )}
          {statusLine}
        </p>
        {speech.interim && (
          <p className="max-w-md text-muted italic" aria-live="off">
            {speech.interim}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="field-label">
          Visit description
        </label>
        <p id="description-hint" className="field-hint mb-1">
          Your speech appears here. You can also type, or correct any word. Use made-up details only.
        </p>
        <textarea
          id="description"
          className="input"
          rows={7}
          value={text}
          onChange={(e) => onText(() => e.target.value)}
          aria-describedby="description-hint"
          placeholder={`For example: ${EXAMPLE}`}
          maxLength={10_000}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <span className="tabular">{text.length} / 10000</span>
          {!text && (
            <button type="button" className="font-semibold text-brand-strong underline" onClick={() => onText(() => EXAMPLE)}>
              Fill in the example (synthetic)
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="notice notice-danger" role="alert">
          {error}
        </p>
      )}

      {text.trim().length > 0 && text.trim().length < 3 && (
        <p id="continue-hint" className="field-hint">
          Add a few more words to continue.
        </p>
      )}
      <button
        type="button"
        className="btn btn-primary btn-block sm:w-auto"
        onClick={onContinue}
        disabled={busy || listening || text.trim().length < 3}
        aria-describedby={text.trim().length > 0 && text.trim().length < 3 ? 'continue-hint' : undefined}
      >
        {busy ? 'Reading the description…' : 'Continue to review'}
      </button>
    </div>
  );
}
