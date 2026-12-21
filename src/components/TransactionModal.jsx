'use client';

import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { formatINR, paiseToInput, toDateInputValue } from '@/lib/formatClient';

/**
 * Modal for adding or editing a Received / Spent transaction.
 */
export default function TransactionModal({
  open,
  accounts = [],
  initialTransaction = null,
  defaultAccountId = '',
  defaultType = 'spent',
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(initialTransaction);

  const activeAccounts = accounts.filter((a) => a.status === 'active');

  const [type, setType] = useState(defaultType);
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [note, setNote] = useState('');
  const [transactionDate, setTransactionDate] = useState(toDateInputValue());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialTransaction) {
      setType(initialTransaction.type || 'spent');
      setAmount(paiseToInput(initialTransaction.amountPaise));
      setAccountId(initialTransaction.accountId || activeAccounts[0]?._id || '');
      setNote(initialTransaction.note || '');
      setTransactionDate(toDateInputValue(initialTransaction.transactionDate));
    } else {
      setType(defaultType || 'spent');
      setAmount('');
      const preferred =
        defaultAccountId && activeAccounts.some((a) => a._id === defaultAccountId)
          ? defaultAccountId
          : activeAccounts[0]?._id || '';
      setAccountId(preferred);
      setNote('');
      setTransactionDate(toDateInputValue());
    }
  }, [open, initialTransaction, defaultAccountId, defaultType]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const selectedAccount = accounts.find((a) => a._id === accountId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!accountId) {
      setError('Please select an active account.');
      return;
    }

    setSubmitting(true);
    try {
      const url = isEditing
        ? `/api/transactions/${initialTransaction._id}`
        : '/api/transactions';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId,
          type,
          amount,
          note,
          transactionDate,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Could not save transaction.');
        return;
      }

      onSaved?.(data, isEditing);
    } catch {
      setError('Network error while saving transaction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.45)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div
        className="w-full sm:max-w-md rounded-t-[16px] sm:rounded-[16px] p-5 sm:p-6 max-h-[92vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          boxShadow: 'var(--shadow-overlay)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="tx-modal-title"
            className="text-[17px] font-semibold tracking-[-0.25px]"
            style={{ color: 'var(--text-ink)' }}
          >
            {isEditing ? 'Edit Transaction' : 'Record Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-2 rounded-[6px] cursor-pointer"
            style={{ color: 'var(--text-ink-muted)' }}
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Type Switcher */}
          <div>
            <label
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Transaction Type
            </label>
            <div
              className="grid grid-cols-2 gap-1.5 p-1 rounded-[8px]"
              style={{
                backgroundColor: 'var(--bg-canvas-soft)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <button
                type="button"
                onClick={() => setType('spent')}
                className="flex items-center justify-center gap-2 rounded-[6px] py-2 text-[13px] font-medium min-h-[44px] md:min-h-[36px] cursor-pointer transition-colors"
                style={{
                  backgroundColor: type === 'spent' ? 'var(--bg-surface)' : 'transparent',
                  color: type === 'spent' ? 'var(--text-ink)' : 'var(--text-ink-secondary)',
                  border:
                    type === 'spent'
                      ? '1px solid var(--border-hairline)'
                      : '1px solid transparent',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--status-error)' }}
                />
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Spent</span>
              </button>
              <button
                type="button"
                onClick={() => setType('received')}
                className="flex items-center justify-center gap-2 rounded-[6px] py-2 text-[13px] font-medium min-h-[44px] md:min-h-[36px] cursor-pointer transition-colors"
                style={{
                  backgroundColor: type === 'received' ? 'var(--bg-surface)' : 'transparent',
                  color: type === 'received' ? 'var(--text-ink)' : 'var(--text-ink-secondary)',
                  border:
                    type === 'received'
                      ? '1px solid var(--border-hairline)'
                      : '1px solid transparent',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--status-live)' }}
                />
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>Received</span>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label
              htmlFor="tx-amount"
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
                id="tx-amount"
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

          {/* Account */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="tx-account"
                className="block text-[11px] font-semibold uppercase tracking-[0.65px]"
                style={{ color: 'var(--text-ink-muted)' }}
              >
                Account
              </label>
              {selectedAccount && (
                <span
                  className="font-mono-tech text-[12px]"
                  style={{ color: 'var(--text-ink-muted)' }}
                >
                  Avail: {formatINR(selectedAccount.currentBalancePaise)}
                </span>
              )}
            </div>
            {activeAccounts.length === 0 ? (
              <p className="text-[13px]" style={{ color: 'var(--status-error)' }}>
                No active accounts found. Create an account first.
              </p>
            ) : (
              <select
                id="tx-account"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                required
                className="design-input"
              >
                {activeAccounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name} ({formatINR(acc.currentBalancePaise)})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Note */}
          <div>
            <label
              htmlFor="tx-note"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Note
            </label>
            <input
              id="tx-note"
              type="text"
              maxLength={300}
              placeholder="e.g. Mess fees, Monthly salary, Grocery shopping"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="design-input"
            />
          </div>

          {/* Date */}
          <div>
            <label
              htmlFor="tx-date"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Transaction Date
            </label>
            <input
              id="tx-date"
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              required
              className="design-input font-mono-tech"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[8px] px-3 py-2.5 text-[13px]"
              style={{
                backgroundColor: 'var(--bg-canvas-soft)',
                border: '1px solid var(--status-error)',
                color: 'var(--status-error)',
              }}
            >
              {error}
            </div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || activeAccounts.length === 0}
              className="btn-primary w-full sm:w-auto"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : type === 'received'
                    ? 'Add Received'
                    : 'Record Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
