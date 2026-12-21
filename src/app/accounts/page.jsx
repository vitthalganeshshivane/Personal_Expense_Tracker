import { redirect } from 'next/navigation';
import AccountsClient from '@/components/AccountsClient';
import { getCurrentUser } from '@/lib/auth';
import { getAccountsWithBalances } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export default async function AccountsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  let initialData = { accounts: [], collectiveBalancePaise: 0 };
  let initialError = '';

  try {
    initialData = await getAccountsWithBalances(user._id);
  } catch (error) {
    initialError =
      error?.message?.includes('MONGODB_URI') || error?.name?.includes('Mongo')
        ? 'Could not connect to MongoDB.'
        : 'Unable to load accounts.';
  }

  return <AccountsClient initialData={initialData} initialError={initialError} />;
}
