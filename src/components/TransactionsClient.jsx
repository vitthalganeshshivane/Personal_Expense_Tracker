'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatDisplayDate, formatINR } from '@/lib/formatClient';
import TransactionModal from '@/components/TransactionModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import Toast from '@/components/Toast';

export default function TransactionsClient({
  initialTransactions,
  initialAccounts,
  initialAccountId = 'all',
  initialError = '',
}) {
  const [accounts, setAccounts] = useState(initialAccounts || []);
  const [txData, setTxData] = useState(initialTransactions);
  const [loadError, setLoadError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  const [accountId, setAccountId] = useState(initialAccountId || 'all');
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchTransactions = useCallback(
    async (overrides = {}) => {
      const nextAccountId = overrides.accountId ?? accountId;
      const nextType = overrides.type ?? type;
      const nextSearch = overrides.search ?? search;
      const nextStartDate = overrides.startDate ?? startDate;
      const nextEndDate = overrides.endDate ?? endDate;
      const nextSort = overrides.sort ?? sort;
      const nextPage = overrides.page ?? page;

      setLoading(true);
      setLoadError('');
      try {
        const params = new URLSearchParams();
        if (nextAccountId && nextAccountId !== 'all') params.set('accountId', nextAccountId);
        if (nextType && nextType !== 'all') params.set('type', nextType);
        if (nextSearch.trim()) params.set('search', nextSearch.trim());
        if (nextStartDate) params.set('startDate', nextStartDate);
        if (nextEndDate) params.set('endDate', nextEndDate);
        params.set('sort', nextSort);
        params.set('page', String(nextPage));
        params.set('limit', '20');

        const [txRes, accRes] = await Promise.all([
          fetch(`/api/transactions?${params.toString()}`, { cache: 'no-store' }),
          fetch('/api/accounts', { cache: 'no-store' }),
        ]);

        const txJson = await txRes.json();
        if (!txRes.ok) {
          setLoadError(txJson.error || 'Failed to load transactions.');
          return;
        }
        setTxData(txJson);

        if (accRes.ok) {
          const accJson = await accRes.json();
          setAccounts(accJson.accounts || []);
        }
      } catch {
        setLoadError('Network error while loading transactions.');
      } finally {
        setLoading(false);
      }
    },
    [accountId, type, search, startDate, endDate, sort, page]
  );

  // Debounced search effect when user types in search box
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransactions({ search, page: 1 });
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleFilterChange = (updates) => {
    if (updates.accountId !== undefined) setAccountId(updates.accountId);
    if (updates.type !== undefined) setType(updates.type);
    if (updates.startDate !== undefined) setStartDate(updates.startDate);
    if (updates.endDate !== undefined) setEndDate(updates.endDate);
    if (updates.sort !== undefined) setSort(updates.sort);
    const nextPage = updates.page ?? 1;
    setPage(nextPage);
    fetchTransactions({ ...updates, page: nextPage });
  };

  const clearFilters = () => {
    setAccountId('all');
    setType('all');
    setSearch('');
    setStartDate('');
    setEndDate('');
    setSort('desc');
    setPage(1);
    fetchTransactions({
      accountId: 'all',
      type: 'all',
      search: '',
      startDate: '',
      endDate: '',
      sort: 'desc',
      page: 1,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/transactions/${deleteTarget._id}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: 'error', message: json.error || 'Failed to delete transaction.' });
        return;
      }
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Transaction deleted and balance updated.' });
      await fetchTransactions();
    } catch {
      setToast({ type: 'error', message: 'Network error while deleting transaction.' });
    } finally {
      setDeleting(false);
    }
  };

  const transactions = txData?.transactions || [];
  const pagination = txData?.pagination || { page: 1, totalPages: 1, totalCount: 0 };
  const totals = txData?.totals || { totalReceivedPaise: 0, totalSpentPaise: 0, count: 0 };
  const activeAccounts = accounts.filter((a) => a.status === 'active');
  const hasFilters =
    accountId !== 'all' || type !== 'all' || search.trim() !== '' || startDate !== '' || endDate !== '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="text-[28px] font-semibold leading-[1.2] tracking-[-0.7px]"
            style={{ color: 'var(--text-ink)' }}
          >
            Transactions
          </h1>
          <p className="mt-1 text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
            Search, filter, edit, and audit every received and spent entry.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setTxModalOpen(true);
          }}
          disabled={activeAccounts.length === 0}
          className="btn-primary w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Record Transaction</span>
        </button>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-[12px] p-4 text-[14px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--status-error)',
            color: 'var(--status-error)',
          }}
        >
          {loadError}
        </div>
      )}

      {/* Filters Card */}
      <div
        className="rounded-[12px] p-4 sm:p-5 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search by note */}
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-ink-muted)' }}
            />
            <input
              type="text"
              aria-label="Search transactions by note"
              placeholder="Search note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="design-input pl-10"
            />
          </div>

          {/* Account Filter */}
          <select
            aria-label="Filter by account"
            value={accountId}
            onChange={(e) => handleFilterChange({ accountId: e.target.value })}
            className="design-input"
          >
            <option value="all">All Accounts</option>
            {accounts.map((acc) => (
              <option key={acc._id} value={acc._id}>
                {acc.name} {acc.status === 'archived' ? '(Archived)' : ''}
              </option>
            ))}
          </select>

          {/* Start Date */}
          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => handleFilterChange({ startDate: e.target.value })}
            className="design-input font-mono-tech"
          />

          {/* End Date */}
          <input
            type="date"
            aria-label="End date"
            value={endDate}
            onChange={(e) => handleFilterChange({ endDate: e.target.value })}
            className="design-input font-mono-tech"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Type Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'all', label: 'All Types' },
              { key: 'received', label: 'Received' },
              { key: 'spent', label: 'Spent' },
            ].map((item) => {
              const active = type === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleFilterChange({ type: item.key })}
                  className="rounded-full px-3 py-1 text-[12px] font-mono-tech font-medium cursor-pointer min-h-[44px] md:min-h-[32px]"
                  style={{
                    backgroundColor: active ? 'var(--color-primary)' : 'var(--bg-canvas-soft)',
                    color: active ? 'var(--color-on-primary)' : 'var(--text-ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort order"
              value={sort}
              onChange={(e) => handleFilterChange({ sort: e.target.value })}
              className="btn-utility"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>

            {hasFilters && (
              <button type="button" onClick={clearFilters} className="btn-utility">
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Filtered Totals Strip */}
        <div
          className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-mono-tech"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          <span style={{ color: 'var(--text-ink-muted)' }}>
            Matches: <strong style={{ color: 'var(--text-ink)' }}>{totals.count}</strong>
          </span>
          <span style={{ color: 'var(--text-ink-muted)' }}>
            Received:{' '}
            <strong style={{ color: 'var(--status-live)' }}>
              +{formatINR(totals.totalReceivedPaise)}
            </strong>
          </span>
          <span style={{ color: 'var(--text-ink-muted)' }}>
            Spent:{' '}
            <strong style={{ color: 'var(--text-ink)' }}>
              -{formatINR(totals.totalSpentPaise)}
            </strong>
          </span>
        </div>
      </div>

      {/* Transaction List */}
      {loading && transactions.length === 0 ? (
        <div
          className="rounded-[12px] p-8 text-center text-[14px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            color: 'var(--text-ink-muted)',
          }}
        >
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <div
          className="rounded-[12px] p-8 text-center"
          style={{
            backgroundColor: 'var(--bg-canvas-soft)',
            border: '1px dashed var(--border-hairline-strong)',
          }}
        >
          <p className="text-[14px] font-medium" style={{ color: 'var(--text-ink)' }}>
            No matching transactions
          </p>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
            {hasFilters
              ? 'Try clearing or adjusting your active filters.'
              : 'Record a received amount or expense to see it here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => {
            const isReceived = tx.type === 'received';
            const isArchivedAccount = tx.accountStatus === 'archived';
            return (
              <div
                key={tx._id}
                className="rounded-[8px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0 mt-2 sm:mt-0"
                    style={{
                      backgroundColor: isReceived
                        ? 'var(--status-live)'
                        : 'var(--status-error)',
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-[14px] font-medium break-words"
                      style={{ color: 'var(--text-ink)' }}
                    >
                      {tx.note || (isReceived ? 'Money received' : 'Expense')}
                    </p>
                    <div
                      className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px]"
                      style={{ color: 'var(--text-ink-muted)' }}
                    >
                      <span>
                        {tx.accountName}
                        {isArchivedAccount ? ' (Archived)' : ''}
                      </span>
                      <span>·</span>
                      <span className="font-mono-tech">
                        {formatDisplayDate(tx.transactionDate)}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        {isReceived ? (
                          <ArrowDownLeft className="w-3 h-3" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3" />
                        )}
                        {isReceived ? 'Received' : 'Spent'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-4 sm:pl-0">
                  <span
                    className="font-mono-tech text-[14px] font-semibold tabular-nums"
                    style={{ color: isReceived ? 'var(--status-live)' : 'var(--text-ink)' }}
                  >
                    {isReceived ? '+' : '-'}
                    {formatINR(tx.amountPaise)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={isArchivedAccount}
                      onClick={() => {
                        setEditingTx(tx);
                        setTxModalOpen(true);
                      }}
                      title={
                        isArchivedAccount
                          ? 'Activate account to edit'
                          : 'Edit transaction'
                      }
                      aria-label={`Edit transaction ${tx.note || ''}`}
                      className="p-2 rounded-[6px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ color: 'var(--text-ink-muted)' }}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isArchivedAccount}
                      onClick={() => setDeleteTarget(tx)}
                      title={
                        isArchivedAccount
                          ? 'Activate account to delete'
                          : 'Delete transaction'
                      }
                      aria-label={`Delete transaction ${tx.note || ''}`}
                      className="p-2 rounded-[6px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ color: 'var(--text-ink-muted)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="font-mono-tech text-[12px]" style={{ color: 'var(--text-ink-muted)' }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => handleFilterChange({ page: pagination.page - 1 })}
              className="btn-secondary"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => handleFilterChange({ page: pagination.page + 1 })}
              className="btn-secondary"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <TransactionModal
        open={txModalOpen}
        accounts={activeAccounts}
        initialTransaction={editingTx}
        defaultAccountId={accountId !== 'all' ? accountId : ''}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        onSaved={async (_res, wasEditing) => {
          setTxModalOpen(false);
          setEditingTx(null);
          setToast({
            type: 'success',
            message: wasEditing ? 'Transaction updated.' : 'Transaction recorded.',
          });
          await fetchTransactions();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Transaction"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.note || deleteTarget.type}" (${formatINR(
                deleteTarget.amountPaise
              )}) from ${deleteTarget.accountName}?`
            : ''
        }
        confirmLabel="Delete Transaction"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
