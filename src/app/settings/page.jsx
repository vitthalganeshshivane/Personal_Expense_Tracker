import { redirect } from 'next/navigation';
import SettingsClient from '@/components/SettingsClient';
import { getCurrentUser } from '@/lib/auth';
import { connectDB, supportsMongoTransactions } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  let initialHealth = { ok: false, supportsTransactions: false, error: 'Not checked' };
  try {
    await connectDB();
    initialHealth = {
      ok: true,
      supportsTransactions: supportsMongoTransactions(),
    };
  } catch (error) {
    initialHealth = {
      ok: false,
      supportsTransactions: false,
      error: error?.message?.includes('MONGODB_URI') ? 'MONGODB_URI missing' : 'Connection failed',
    };
  }

  return <SettingsClient initialHealth={initialHealth} user={user} />;
}
