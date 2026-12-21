import { redirect } from 'next/navigation';
import DashboardClient from '@/components/DashboardClient';
import { getCurrentUser } from '@/lib/auth';
import { getDashboardSummary } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  let initialData = null;
  let initialError = '';

  try {
    initialData = await getDashboardSummary(user._id);
  } catch (error) {
    initialError =
      error?.message?.includes('MONGODB_URI') || error?.name?.includes('Mongo')
        ? 'Could not connect to MongoDB. Check your MONGODB_URI environment variable and database status.'
        : 'Unable to load dashboard data.';
  }

  return <DashboardClient initialData={initialData} initialError={initialError} />;
}
