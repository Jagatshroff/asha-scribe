import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/server/dal.ts';
import { getVisit } from '@/lib/server/queries.ts';
import { todayInIndia } from '@/lib/core/dates.ts';
import { EditVisitForm } from './EditVisitForm.tsx';

export default async function EditVisitPage(props: PageProps<'/visits/[id]/edit'>) {
  const user = await requireRole('asha_worker');
  const { id } = await props.params;
  const visit = await getVisit(id);
  // Only the worker who recorded a visit may edit it.
  if (!visit || visit.workerId !== user.id) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold">Edit visit</h1>
      <EditVisitForm
        visitId={visit.id}
        today={todayInIndia()}
        initial={{
          patientName: visit.patientName,
          visitDate: visit.visitDate,
          visitType: visit.visitType,
          notes: visit.notes,
          facts: visit.facts,
        }}
      />
    </div>
  );
}
