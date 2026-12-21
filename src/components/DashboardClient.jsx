'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  ArrowUpRight,
  ArrowDownLeft,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import { formatDisplayDate, formatINR } from '@/lib/formatClient';
import TransactionModal from '@/components/TransactionModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import Toast from '@/components/Toast';

function getPeriodDates(periodKey) {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();

  if (periodKey === 'this_month') {
    const start = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
    const end = new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10);
    return { startDate: start, endDate: end };
  }
  if (periodKey === 'last_30') {
    const end = new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
    const start = new Date(Date.UTC(y, m, d - 29)).toISOString().slice(0, 10);
    return { startDate: start, endDate: end };
  }
  return { startDate: '', endDate: '' };
}

export default function DashboardClient({ initialData, initialError = '' }) {
  const [data, setData] = useState(initialData);
  const [loadError, setLoadError] = useState(initialError);
  const [selectedAccountId, setSelectedAccountId] = useState('all');
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(false);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const refreshDashboard = useCallback(async (nextAccountId = selectedAccountId, nextPeriod = period) => {
    setLoading(true);
    setLoadError('');
    try {
      const params = new URLSearchParams();
      if (nextAccountId && nextAccountId !== 'all') {
        params.set('accountId', nextAccountId);
      }
      const { startDate, endDate } = getPeriodDates(nextPeriod);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);

      const res = await fetch(`/api/dashboard?${params.toString()}`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setLoadError(json.error || 'Failed to refresh dashboard.');
        return;
      }
      setData(json);
    } catch {
      setLoadError('Network error while loading dashboard.');
    } finally {
      setLoading(false);
    }
  }, [selectedAccountId, period]);

  const handleModeChange = (nextAccountId) => {
    setSelectedAccountId(nextAccountId);
    refreshDashboard(nextAccountId, period);
  };

  const handlePeriodChange = (nextPeriod) => {
    setPeriod(nextPeriod);
    refreshDashboard(selectedAccountId, nextPeriod);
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
      await refreshDashboard();
    } catch {
      setToast({ type: 'error', message: 'Network error while deleting transaction.' });
    } finally {
      setDeleting(false);
    }
  };

  const activeAccounts = data?.activeAccounts || [];
  const summary = data?.summary || {
    totalBalancePaise: 0,
    totalReceivedPaise: 0,
    totalSpentPaise: 0,
    transactionCount: 0,
  };
  const recentTransactions = data?.recentTransactions || [];
  const recentTransfers = data?.recentTransfers || [];
  const isIndividual = selectedAccountId !== 'all' && Boolean(data?.selectedAccount);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="text-[28px] font-semibold leading-[1.2] tracking-[-0.7px]"
            style={{ color: 'var(--text-ink)' }}
          >
            Dashboard
          </h1>
          <p className="mt-1 text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
            {isIndividual
              ? `Viewing ${data.selectedAccount.name} individually`
              : `Collective ledger across ${activeAccounts.length} active account${activeAccounts.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/transfers" className="btn-secondary">
            <ArrowLeftRight className="w-4 h-4" />
            <span>Transfer</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setTxModalOpen(true);
            }}
            disabled={activeAccounts.length === 0}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            <span>Record Transaction</span>
          </button>
        </div>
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

      {/* Mode Switcher (Collective vs Individual) + Period Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Account view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedAccountId === 'all'}
            onClick={() => handleModeChange('all')}
            className="rounded-full px-3.5 py-1.5 text-[12px] font-mono-tech font-medium cursor-pointer transition-colors min-h-[44px] md:min-h-[32px]"
            style={{
              backgroundColor:
                selectedAccountId === 'all' ? 'var(--color-primary)' : 'var(--bg-canvas-soft)',
              color:
                selectedAccountId === 'all'
                  ? 'var(--color-on-primary)'
                  : 'var(--text-ink-secondary)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            Collective ({activeAccounts.length})
          </button>

          {activeAccounts.map((acc) => {
            const active = selectedAccountId === acc._id;
            return (
              <button
                key={acc._id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeChange(acc._id)}
                className="rounded-full px-3.5 py-1.5 text-[12px] font-mono-tech font-medium cursor-pointer transition-colors min-h-[44px] md:min-h-[32px]"
                style={{
                  backgroundColor: active ? 'var(--color-primary)' : 'var(--bg-canvas-soft)',
                  color: active ? 'var(--color-on-primary)' : 'var(--text-ink-secondary)',
                  border: active
                    ? '1px solid var(--color-primary)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                {acc.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { key: 'all', label: 'All Time' },
            { key: 'this_month', label: 'This Month' },
            { key: 'last_30', label: 'Last 30d' },
          ].map((item) => {
            const active = period === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handlePeriodChange(item.key)}
                className="btn-utility"
                style={{
                  borderColor: active ? 'var(--color-accent)' : 'var(--border-hairline)',
                  color: active ? 'var(--text-ink)' : 'var(--text-ink-secondary)',
                  backgroundColor: active ? 'var(--color-accent-soft)' : 'var(--bg-canvas-soft)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Financial Summary */}
      <section aria-label="Financial summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Polarity-Flipped Featured Balance Card (DESIGN.md ex-pricing-tier-featured) */}
        <div
          className="rounded-[12px] p-5 sm:p-6 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-on-primary)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.65px] opacity-75">
              {isIndividual ? `${data.selectedAccount.name} Balance` : 'Collective Balance'}
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--status-live)' }}
            />
          </div>
          <div className="mt-3 font-mono-tech text-[26px] sm:text-[28px] font-bold tracking-[-0.7px] tabular-nums break-all">
            {loading ? '...' : formatINR(summary.totalBalancePaise)}
          </div>
          <p className="mt-2 text-[12px] opacity-75">
            {isIndividual
              ? `Collective total: ${formatINR(data.collectiveBalancePaise)}`
              : `Sum of ${activeAccounts.length} active account${activeAccounts.length === 1 ? '' : 's'}`}
          </p>
        </div>

        {/* Total Received */}
        <div
          className="rounded-[12px] p-5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.65px]"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Money Received
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--status-live)' }}
            />
          </div>
          <div
            className="mt-3 font-mono-tech text-[22px] font-semibold tracking-[-0.4px] tabular-nums"
            style={{ color: 'var(--text-ink)' }}
          >
            {loading ? '...' : formatINR(summary.totalReceivedPaise)}
          </div>
          <p className="mt-2 text-[12px]" style={{ color: 'var(--text-ink-muted)' }}>
            Excludes internal transfers
          </p>
        </div>

        {/* Total Spent */}
        <div
          className="rounded-[12px] p-5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.65px]"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Money Spent
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--status-error)' }}
            />
          </div>
          <div
            className="mt-3 font-mono-tech text-[22px] font-semibold tracking-[-0.4px] tabular-nums"
            style={{ color: 'var(--text-ink)' }}
          >
            {loading ? '...' : formatINR(summary.totalSpentPaise)}
          </div>
          <p className="mt-2 text-[12px]" style={{ color: 'var(--text-ink-muted)' }}>
            Excludes internal transfers
          </p>
        </div>

        {/* Transaction Count */}
        <div
          className="rounded-[12px] p-5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.65px]"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Transactions
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--color-accent)' }}
            />
          </div>
          <div
            className="mt-3 font-mono-tech text-[22px] font-semibold tracking-[-0.4px] tabular-nums"
            style={{ color: 'var(--text-ink)' }}
          >
            {loading ? '...' : summary.transactionCount}
          </div>
          <p className="mt-2 text-[12px]" style={{ color: 'var(--text-ink-muted)' }}>
            {period === 'all'
              ? 'All recorded entries'
              : period === 'this_month'
                ? 'Current month'
                : 'Last 30 days'}
          </p>
        </div>
      </section>

      {/* Account Overview */}
      <section aria-label="Accounts overview" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            className="text-[17px] font-semibold tracking-[-0.25px]"
            style={{ color: 'var(--text-ink)' }}
          >
            Accounts
          </h2>
          <Link
            href="/accounts"
            className="text-[13px] font-medium"
            style={{ color: 'var(--color-accent)' }}
          >
            Manage accounts →
          </Link>
        </div>

        {activeAccounts.length === 0 ? (
          <div
            className="rounded-[12px] p-8 text-center"
            style={{
              backgroundColor: 'var(--bg-canvas-soft)',
              border: '1px dashed var(--border-hairline-strong)',
            }}
          >
            <Wallet className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--text-ink-muted)' }} />
            <p className="text-[14px] font-medium" style={{ color: 'var(--text-ink)' }}>
              No active accounts yet
            </p>
            <p className="mt-1 text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
              Create an account such as HDFC Bank, SBI Bank, or Cash to start tracking.
            </p>
            <Link href="/accounts" className="btn-primary mt-4 inline-flex">
              <Plus className="w-4 h-4" />
              <span>Create Account</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeAccounts.map((acc) => (
              <Link
                key={acc._id}
                href={`/transactions?accountId=${acc._id}`}
                className="rounded-[12px] p-5 transition-colors block"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border:
                    selectedAccountId === acc._id
                      ? '1px solid var(--color-accent)'
                      : '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: 'var(--status-live)' }}
                    />
                    <span
                      className="text-[15px] font-semibold tracking-[-0.15px] truncate"
                      style={{ color: 'var(--text-ink)' }}
                    >
                      {acc.name}
                    </span>
                  </div>
                  <span
                    className="font-mono-tech text-[11px] px-2 py-0.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-canvas-soft)',
                      color: 'var(--text-ink-muted)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {acc.transactionCount} tx
                  </span>
                </div>

                <div
                  className="mt-3 font-mono-tech text-[20px] font-semibold tabular-nums"
                  style={{ color: 'var(--text-ink)' }}
                >
                  {formatINR(acc.currentBalancePaise)}
                </div>

                <div
                  className="mt-3 pt-3 flex items-center justify-between text-[12px] font-mono-tech"
                  style={{
                    borderTop: '1px solid var(--border-hairline)',
                    color: 'var(--text-ink-muted)',
                  }}
                >
                  <span>+{formatINR(acc.totalReceivedPaise)}</span>
                  <span>-{formatINR(acc.totalSpentPaise)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Recent Transactions & Recent Transfers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section aria-label="Recent transactions" className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2
              className="text-[17px] font-semibold tracking-[-0.25px]"
              style={{ color: 'var(--text-ink)' }}
            >
              Recent Transactions
            </h2>
            <Link
              href={
                selectedAccountId !== 'all'
                  ? `/transactions?accountId=${selectedAccountId}`
                  : '/transactions'
              }
              className="text-[13px] font-medium"
              style={{ color: 'var(--color-accent)' }}
            >
              View all →
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div
              className="rounded-[12px] p-6 text-center"
              style={{
                backgroundColor: 'var(--bg-canvas-soft)',
                border: '1px dashed var(--border-hairline-strong)',
              }}
            >
              <p className="text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
                No transactions recorded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTransactions.map((tx) => {
                const isReceived = tx.type === 'received';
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
                          className="text-[14px] font-medium truncate"
                          style={{ color: 'var(--text-ink)' }}
                        >
                          {tx.note || (isReceived ? 'Money received' : 'Expense')}
                        </p>
                        <div
                          className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px]"
                          style={{ color: 'var(--text-ink-muted)' }}
                        >
                          <span>{tx.accountName}</span>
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
                        style={{
                          color: isReceived ? 'var(--status-live)' : 'var(--text-ink)',
                        }}
                      >
                        {isReceived ? '+' : '-'}
                        {formatINR(tx.amountPaise)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTx(tx);
                            setTxModalOpen(true);
                          }}
                          aria-label={`Edit transaction ${tx.note || ''}`}
                          className="p-2 rounded-[6px] cursor-pointer"
                          style={{ color: 'var(--text-ink-muted)' }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(tx)}
                          aria-label={`Delete transaction ${tx.note || ''}`}
                          className="p-2 rounded-[6px] cursor-pointer"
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
        </section>

        {/* Recent Transfers */}
        <section aria-label="Recent internal transfers" className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2
              className="text-[17px] font-semibold tracking-[-0.25px]"
              style={{ color: 'var(--text-ink)' }}
            >
              Recent Transfers
            </h2>
            <Link
              href="/transfers"
              className="text-[13px] font-medium"
              style={{ color: 'var(--color-accent)' }}
            >
              Transfer →
            </Link>
          </div>

          {recentTransfers.length === 0 ? (
            <div
              className="rounded-[12px] p-6 text-center"
              style={{
                backgroundColor: 'var(--bg-canvas-soft)',
                border: '1px dashed var(--border-hairline-strong)',
              }}
            >
              <p className="text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
                No internal transfers yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTransfers.map((tr) => (
                <div
                  key={tr._id}
                  className="rounded-[8px] px-4 py-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--status-oss)' }}
                      />
                      <span
                        className="text-[13px] font-medium truncate"
                        style={{ color: 'var(--text-ink)' }}
                      >
                        {tr.fromAccountName} → {tr.toAccountName}
                      </span>
                    </div>
                    <span
                      className="font-mono-tech text-[13px] font-semibold tabular-nums shrink-0"
                      style={{ color: 'var(--text-ink)' }}
                    >
                      {formatINR(tr.amountPaise)}
                    </span>
                  </div>
                  <div
                    className="mt-1 flex items-center justify-between text-[12px]"
                    style={{ color: 'var(--text-ink-muted)' }}
                  >
                    <span className="truncate">{tr.note || 'Internal transfer'}</span>
                    <span className="font-mono-tech shrink-0 ml-2">
                      {formatDisplayDate(tr.transferDate)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <TransactionModal
        open={txModalOpen}
        accounts={activeAccounts}
        initialTransaction={editingTx}
        defaultAccountId={selectedAccountId !== 'all' ? selectedAccountId : ''}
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
          await refreshDashboard();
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
