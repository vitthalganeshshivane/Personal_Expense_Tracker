import { redirect } from 'next/navigation';
import TransactionsClient from '@/components/TransactionsClient';
import { getCurrentUser } from '@/lib/auth';
import { getAccountsWithBalances, listTransactions } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export default async function TransactionsPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const params = await searchParams;
  const initialAccountId = params?.accountId || 'all';

  let initialTransactions = {
    transactions: [],
    pagination: { page: 1, limit: 20, totalCount: 0, totalPages: 1 },
    totals: { totalReceivedPaise: 0, totalSpentPaise: 0, count: 0 },
  };
  let initialAccounts = [];
  let initialError = '';

  try {
    const [txRes, accRes] = await Promise.all([
      listTransactions(user._id, {
        accountId: initialAccountId !== 'all' ? initialAccountId : undefined,
        page: 1,
        limit: 20,
      }),
      getAccountsWithBalances(user._id),
    ]);
    initialTransactions = txRes;
    initialAccounts = accRes.accounts;
  } catch (error) {
    initialError =
      error?.message?.includes('MONGODB_URI') || error?.name?.includes('Mongo')
        ? 'Could not connect to MongoDB.'
        : error?.message || 'Unable to load transactions.';
  }

  return (
    <TransactionsClient
      initialTransactions={initialTransactions}
      initialAccounts={initialAccounts}
      initialAccountId={initialAccountId}
      initialError={initialError}
    />
  );
}
