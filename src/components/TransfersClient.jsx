'use client';

import { useCallback, useState } from 'react';
import { ArrowLeftRight, ArrowRight, Trash2 } from 'lucide-react';
import { formatDisplayDate, formatINR, toDateInputValue } from '@/lib/formatClient';
import ConfirmDialog from '@/components/ConfirmDialog';
import Toast from '@/components/Toast';

export default function TransfersClient({
  initialTransfers,
  initialAccounts,
  initialError = '',
}) {
  const [accounts, setAccounts] = useState(initialAccounts || []);
  const [transfersData, setTransfersData] = useState(initialTransfers);
  const [loadError, setLoadError] = useState(initialError);

  const activeAccounts = accounts.filter((a) => a.status === 'active');

  const [fromAccountId, setFromAccountId] = useState(activeAccounts[0]?._id || '');
  const [toAccountId, setToAccountId] = useState(activeAccounts[1]?._id || '');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [transferDate, setTransferDate] = useState(toDateInputValue());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const refreshAll = useCallback(async () => {
    try {
      const [trRes, accRes] = await Promise.all([
        fetch('/api/transfers?limit=30', { cache: 'no-store' }),
        fetch('/api/accounts', { cache: 'no-store' }),
      ]);
      if (trRes.ok) {
        setTransfersData(await trRes.json());
      }
      if (accRes.ok) {
        const accJson = await accRes.json();
        setAccounts(accJson.accounts || []);
      }
      setLoadError('');
    } catch {
      setLoadError('Network error while refreshing transfers.');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    if (!fromAccountId || !toAccountId) {
      setFormError('Please select both source and destination accounts.');
      return;
    }
    if (fromAccountId === toAccountId) {
      setFormError('Source and destination accounts must be different.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromAccountId,
          toAccountId,
          amount,
          note,
          transferDate,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(json.error || 'Could not complete transfer.');
        return;
      }

      setAmount('');
      setNote('');
      setToast({
        type: 'success',
        message: `Transferred ${formatINR(json.transfer.amountPaise)} from ${json.transfer.fromAccountName} to ${json.transfer.toAccountName}.`,
      });
      await refreshAll();
    } catch {
      setFormError('Network error while processing transfer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/transfers/${deleteTarget._id}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: 'error', message: json.error || 'Could not reverse transfer.' });
        setDeleteTarget(null);
        return;
      }
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Transfer reversed and account balances restored.' });
      await refreshAll();
    } catch {
      setToast({ type: 'error', message: 'Network error while reversing transfer.' });
    } finally {
      setDeleting(false);
    }
  };

  const transfers = transfersData?.transfers || [];
  const fromAccount = activeAccounts.find((a) => a._id === fromAccountId);

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-[28px] font-semibold leading-[1.2] tracking-[-0.7px]"
          style={{ color: 'var(--text-ink)' }}
        >
          Internal Transfers
        </h1>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
          Move money between your accounts. Transfers never count as income or expenses, and your
          collective balance stays unchanged.
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Transfer Form */}
        <section
          aria-label="New internal transfer"
          className="lg:col-span-5 rounded-[12px] p-5 sm:p-6 self-start"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--status-oss)' }}
            />
            <h2
              className="text-[17px] font-semibold tracking-[-0.25px]"
              style={{ color: 'var(--text-ink)' }}
            >
              New Transfer
            </h2>
          </div>

          {activeAccounts.length < 2 ? (
            <p className="text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
              You need at least 2 active accounts to perform an internal transfer.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="tr-from"
                    className="block text-[11px] font-semibold uppercase tracking-[0.65px]"
                    style={{ color: 'var(--text-ink-muted)' }}
                  >
                    From Account
                  </label>
                  {fromAccount && (
                    <span
                      className="font-mono-tech text-[12px]"
                      style={{ color: 'var(--text-ink-muted)' }}
                    >
                      Avail: {formatINR(fromAccount.currentBalancePaise)}
                    </span>
                  )}
                </div>
                <select
                  id="tr-from"
                  value={fromAccountId}
                  onChange={(e) => setFromAccountId(e.target.value)}
                  required
                  className="design-input"
                >
                  {activeAccounts.map((acc) => (
                    <option key={acc._id} value={acc._id}>
                      {acc.name} ({formatINR(acc.currentBalancePaise)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tr-to"
                  className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
                  style={{ color: 'var(--text-ink-muted)' }}
                >
                  To Account
                </label>
                <select
                  id="tr-to"
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  required
                  className="design-input"
                >
                  {activeAccounts.map((acc) => (
                    <option key={acc._id} value={acc._id}>
                      {acc.name} ({formatINR(acc.currentBalancePaise)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tr-amount"
                  className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
                  style={{ color: 'var(--text-ink-muted)' }}
                >
                  Amount (INR)
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 font-mono-tech text-[14px]"
                    style={{ color: 'var(--text-ink-muted)' }}
                  >
                    ₹
                  </span>
                  <input
                    id="tr-amount"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="design-input font-mono-tech pl-8"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="tr-note"
                  className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
                  style={{ color: 'var(--text-ink-muted)' }}
                >
                  Note (Optional)
                </label>
                <input
                  id="tr-note"
                  type="text"
                  maxLength={300}
                  placeholder="e.g. Monthly savings move, ATM withdrawal"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="design-input"
                />
              </div>

              <div>
                <label
                  htmlFor="tr-date"
                  className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
                  style={{ color: 'var(--text-ink-muted)' }}
                >
                  Transfer Date
                </label>
                <input
                  id="tr-date"
                  type="date"
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  required
                  className="design-input font-mono-tech"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-[8px] px-3 py-2.5 text-[13px]"
                  style={{
                    backgroundColor: 'var(--bg-canvas-soft)',
                    border: '1px solid var(--status-error)',
                    color: 'var(--status-error)',
                  }}
                >
                  {formError}
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full">
                <ArrowLeftRight className="w-4 h-4" />
                <span>{submitting ? 'Transferring...' : 'Complete Transfer'}</span>
              </button>
            </form>
          )}
        </section>

        {/* Transfer History */}
        <section aria-label="Transfer history" className="lg:col-span-7 space-y-3">
          <h2
            className="text-[17px] font-semibold tracking-[-0.25px]"
            style={{ color: 'var(--text-ink)' }}
          >
            Transfer History
          </h2>

          {transfers.length === 0 ? (
            <div
              className="rounded-[12px] p-8 text-center"
              style={{
                backgroundColor: 'var(--bg-canvas-soft)',
                border: '1px dashed var(--border-hairline-strong)',
              }}
            >
              <p className="text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
                No internal transfers recorded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {transfers.map((tr) => (
                <div
                  key={tr._id}
                  className="rounded-[8px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0 mt-2 sm:mt-0"
                      style={{ backgroundColor: 'var(--status-oss)' }}
                    />
                    <div className="min-w-0">
                      <div
                        className="flex flex-wrap items-center gap-1.5 text-[14px] font-medium"
                        style={{ color: 'var(--text-ink)' }}
                      >
                        <span>{tr.fromAccountName}</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: 'var(--text-ink-muted)' }}
                        />
                        <span>{tr.toAccountName}</span>
                      </div>
                      <div
                        className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px]"
                        style={{ color: 'var(--text-ink-muted)' }}
                      >
                        <span>{tr.note || 'Internal transfer'}</span>
                        <span>·</span>
                        <span className="font-mono-tech">
                          {formatDisplayDate(tr.transferDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-4 sm:pl-0">
                    <span
                      className="font-mono-tech text-[14px] font-semibold tabular-nums"
                      style={{ color: 'var(--text-ink)' }}
                    >
                      {formatINR(tr.amountPaise)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(tr)}
                      aria-label="Reverse transfer"
                      title="Reverse transfer"
                      className="p-2 rounded-[6px] cursor-pointer"
                      style={{ color: 'var(--text-ink-muted)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Reverse Internal Transfer"
        message={
          deleteTarget
            ? `Reverse transfer of ${formatINR(deleteTarget.amountPaise)} from ${
                deleteTarget.fromAccountName
              } to ${deleteTarget.toAccountName}?`
            : ''
        }
        confirmLabel="Reverse Transfer"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
