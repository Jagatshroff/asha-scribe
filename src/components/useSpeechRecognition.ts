'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

// Minimal typings for the Web Speech API, which TypeScript's DOM library does
// not fully include. Chrome and Edge expose it as webkitSpeechRecognition.
type RecognitionAlternative = { transcript: string };
type RecognitionResult = { isFinal: boolean; length: number; [index: number]: RecognitionAlternative };
type RecognitionEvent = { resultIndex: number; results: { length: number; [index: number]: RecognitionResult } };
type RecognitionErrorEvent = { error: string };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type SpeechStatus = 'checking' | 'ready' | 'starting' | 'recording' | 'processing' | 'done' | 'error';
export type SpeechProblem = 'unsupported' | 'denied' | 'no-mic' | 'offline' | 'network' | 'language' | 'no-speech' | 'failed';

export const PROBLEM_TEXT: Record<SpeechProblem, string> = {
  unsupported: 'This browser cannot turn speech into text. Type the description instead, or open ASHA Scribe in Chrome or Edge.',
  denied: 'Microphone access is blocked. Allow the microphone for this site in your browser settings, or type the description.',
  'no-mic': 'No microphone was found. Connect one, or type the description.',
  offline: 'You are offline. Voice input needs an internet connection. Type the description instead.',
  network: 'The speech service could not be reached. Check your connection and try again, or type the description.',
  language: 'This browser cannot recognise speech in the chosen language. Choose another language, or type the description.',
  'no-speech': 'No speech was heard. Hold the phone closer and try again.',
  failed: 'Voice input stopped unexpectedly. Try again, or type the description.',
};

function problemFor(code: string): SpeechProblem {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'denied';
    case 'audio-capture':
      return 'no-mic';
    case 'network':
      return 'network';
    case 'language-not-supported':
      return 'language';
    case 'no-speech':
      return 'no-speech';
    default:
      return 'failed';
  }
}

const noSubscribe = () => () => {};

// Appends each final piece of recognised speech through onFinal. No audio is
// kept: the browser API returns text only.
export function useSpeechRecognition(lang: string, onFinal: (text: string) => void) {
  // Support is only known in the browser. The server snapshot is null, which
  // shows as "checking" until the page has loaded.
  const supported = useSyncExternalStore(noSubscribe, () => recognitionCtor() !== null, () => null);
  const [runStatus, setStatus] = useState<SpeechStatus>('ready');
  const [runProblem, setProblem] = useState<SpeechProblem | null>(null);
  const [interim, setInterim] = useState('');
  const recRef = useRef<Recognition | null>(null);
  const problemRef = useRef<SpeechProblem | null>(null);
  const onFinalRef = useRef(onFinal);
  useEffect(() => {
    onFinalRef.current = onFinal;
  });
  useEffect(() => () => recRef.current?.abort(), []);

  const status: SpeechStatus = supported === null ? 'checking' : supported ? runStatus : 'error';
  const problem: SpeechProblem | null = supported === false ? 'unsupported' : runProblem;

  const start = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setProblem('unsupported');
      setStatus('error');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setProblem('offline');
      setStatus('error');
      return;
    }
    recRef.current?.abort();
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    problemRef.current = null;
    setProblem(null);
    setInterim('');

    rec.onstart = () => setStatus('recording');
    rec.onresult = (e) => {
      let pending = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        const text = result?.[0]?.transcript ?? '';
        if (result?.isFinal) {
          if (text.trim()) onFinalRef.current(text.trim());
        } else {
          pending += text;
        }
      }
      setInterim(pending);
    };
    rec.onerror = (e) => {
      // "aborted" is what our own stop/abort produces; it is not a failure.
      if (e.error === 'aborted') return;
      problemRef.current = problemFor(e.error);
      setProblem(problemRef.current);
    };
    rec.onend = () => {
      setInterim('');
      setStatus(problemRef.current ? 'error' : 'done');
      recRef.current = null;
    };

    recRef.current = rec;
    setStatus('starting');
    try {
      rec.start();
    } catch {
      problemRef.current = 'failed';
      setProblem('failed');
      setStatus('error');
    }
  }, [lang]);

  const stop = useCallback(() => {
    if (!recRef.current) return;
    setStatus('processing');
    recRef.current.stop();
  }, []);

  return { status, problem, interim, start, stop };
}
