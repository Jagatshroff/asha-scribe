import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/server/dal.ts';
import { homePathFor } from '@/lib/core/roles.ts';

export default async function Home() {
  const user = await requireUser();
  redirect(homePathFor(user.role));
}
