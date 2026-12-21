import { redirect } from 'next/navigation';
import TransfersClient from '@/components/TransfersClient';
import { getCurrentUser } from '@/lib/auth';
import { getAccountsWithBalances, listTransfers } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export default async function TransfersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  let initialTransfers = {
    transfers: [],
    pagination: { page: 1, limit: 30, totalCount: 0, totalPages: 1 },
  };
  let initialAccounts = [];
  let initialError = '';

  try {
    const [trRes, accRes] = await Promise.all([
      listTransfers(user._id, { page: 1, limit: 30 }),
      getAccountsWithBalances(user._id),
    ]);
    initialTransfers = trRes;
    initialAccounts = accRes.accounts;
  } catch (error) {
    initialError =
      error?.message?.includes('MONGODB_URI') || error?.name?.includes('Mongo')
        ? 'Could not connect to MongoDB.'
        : 'Unable to load transfers.';
  }

  return (
    <TransfersClient
      initialTransfers={initialTransfers}
      initialAccounts={initialAccounts}
      initialError={initialError}
    />
  );
}
