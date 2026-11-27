import { requireRole } from '@/lib/server/dal.ts';
import { RecordVisit } from './RecordVisit.tsx';

export default async function NewVisitPage() {
  const user = await requireRole('asha_worker');
  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Record a visit</h1>
      <p className="mb-6 text-muted">Speak or type what happened. You will check everything before it is saved.</p>
      <RecordVisit defaultLanguage={user.language} />
    </div>
  );
}
