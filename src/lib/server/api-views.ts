import 'server-only';
import { dueLabel } from '../core/due.ts';
import type { FollowUp } from './queries.ts';

// Adds the plain-language due label (India time) the phone app displays.
export function withDue(f: FollowUp, today: string) {
  const label = dueLabel(f.dueDate, f.status, today);
  return { ...f, dueText: label.text, dueTone: label.tone };
}
