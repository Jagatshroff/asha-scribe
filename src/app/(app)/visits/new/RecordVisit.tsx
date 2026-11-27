'use client';

import { useCallback, useRef, useState, useTransition, type Dispatch, type SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { extractDescription, saveVisit } from '@/app/actions/visits.ts';
import { buildDraft, draftToPayload, type Draft } from '@/lib/core/draft.ts';
import type { Extraction } from '@/lib/core/extract.ts';
import type { Language } from '@/lib/core/languages.ts';
import { DescribeStep } from './DescribeStep.tsx';
import { ReviewStep } from './ReviewStep.tsx';

type Step = 'describe' | 'review';

export function RecordVisit({ defaultLanguage }: { defaultLanguage: Language }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>('describe');
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [text, setText] = useState('');
  const usedVoice = useRef(false);

  const [extraction, setExtraction] = useState<Extraction | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [today, setToday] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  // One id per record attempt: a retried save returns the same visit.
  const requestId = useRef<string | null>(null);

  const [describeError, setDescribeError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [extracting, startExtract] = useTransition();
  const [saving, startSave] = useTransition();

  // The review screen only renders once a draft exists, so updates apply to it.
  const updateDraft = useCallback<Dispatch<SetStateAction<Draft>>>(
    (u) => setDraft((d) => (d ? (typeof u === 'function' ? u(d) : u) : d)),
    [],
  );
  const onText = useCallback((updater: (prev: string) => string) => setText(updater), []);
  const onVoiceUsed = useCallback(() => {
    usedVoice.current = true;
  }, []);

  const toReview = () => {
    setDescribeError(null);
    startExtract(async () => {
      try {
        const res = await extractDescription({ text, language });
        if (!res.ok) {
          setDescribeError(res.message);
          return;
        }
        setExtraction(res.data.extraction);
        setToday(res.data.today);
        setDraft(buildDraft(res.data.extraction, text));
        setConfirmed(false);
        requestId.current = crypto.randomUUID();
        setStep('review');
        window.scrollTo({ top: 0 });
      } catch {
        setDescribeError('The description could not be sent. Check your connection and try again. Your text is kept.');
      }
    });
  };

  const save = () => {
    if (!draft || !requestId.current) return;
    // Drop blank rows on screen too, so server error positions match the rows.
    const cleaned: Draft = {
      ...draft,
      facts: draft.facts.filter((f) => f.label.trim() || f.value.trim()),
      followUps: draft.followUps.filter((f) => f.action.trim()),
    };
    setDraft(cleaned);
    setSaveError(null);
    setFieldErrors({});
    const payload = draftToPayload(cleaned, {
      clientRequestId: requestId.current,
      originalTranscript: text,
      language,
      inputMethod: usedVoice.current ? 'voice' : 'text',
      confirmed,
    });
    startSave(async () => {
      try {
        const res = await saveVisit(payload);
        if (!res.ok) {
          setSaveError(res.message);
          setFieldErrors(res.fieldErrors ?? {});
          return;
        }
        router.push(`/visits/${res.data.visitId}?saved=1`);
      } catch {
        setSaveError('The visit could not be sent. Check your connection and press Save again. Nothing is lost.');
      }
    });
  };

  return (
    <div className="mx-auto max-w-3xl">
      <ol className="mb-6 flex gap-2 text-sm font-semibold" aria-label="Steps">
        {(['describe', 'review'] as const).map((s, i) => (
          <li
            key={s}
            aria-current={step === s ? 'step' : undefined}
            className={`flex-1 rounded-lg border px-3 py-2 ${
              step === s ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line text-muted'
            }`}
          >
            {i + 1}. {s === 'describe' ? 'Describe the visit' : 'Review and save'}
          </li>
        ))}
      </ol>

      {step === 'describe' && (
        <DescribeStep
          language={language}
          onLanguage={setLanguage}
          text={text}
          onText={onText}
          onVoiceUsed={onVoiceUsed}
          onContinue={toReview}
          busy={extracting}
          error={describeError}
        />
      )}

      {step === 'review' && draft && extraction && (
        <ReviewStep
          draft={draft}
          setDraft={updateDraft}
          extraction={extraction}
          transcript={text}
          today={today}
          confirmed={confirmed}
          setConfirmed={setConfirmed}
          onBack={() => setStep('describe')}
          onSave={save}
          saving={saving}
          saveError={saveError}
          fieldErrors={fieldErrors}
        />
      )}
    </div>
  );
}
