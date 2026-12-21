'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Archive, ArchiveRestore, Pencil, Plus, Trash2, Wallet, X } from 'lucide-react';
import { formatINR, paiseToInput } from '@/lib/formatClient';
import ConfirmDialog from '@/components/ConfirmDialog';
import Toast from '@/components/Toast';

export default function AccountsClient({ initialData, initialError = '' }) {
  const router = useRouter();
  const [accounts, setAccounts] = useState(initialData?.accounts || []);
  const [collectiveBalancePaise, setCollectiveBalancePaise] = useState(
    initialData?.collectiveBalancePaise || 0
  );

  useEffect(() => {
    setAccounts(initialData?.accounts || []);
    setCollectiveBalancePaise(initialData?.collectiveBalancePaise || 0);
  }, [initialData]);
  const [loadError, setLoadError] = useState(initialError);
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [openingInput, setOpeningInput] = useState('0.00');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const refreshAccounts = useCallback(async () => {
    try {
      const res = await fetch('/api/accounts', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setLoadError(json.error || 'Failed to load accounts.');
        return;
      }
      setAccounts(json.accounts || []);
      setCollectiveBalancePaise(json.collectiveBalancePaise || 0);
      setLoadError('');
      router.refresh();
    } catch {
      setLoadError('Network error while loading accounts.');
    }
  }, []);

  const openCreateModal = () => {
    setEditingAccount(null);
    setNameInput('');
    setOpeningInput('0.00');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (acc) => {
    setEditingAccount(acc);
    setNameInput(acc.name);
    setOpeningInput(paiseToInput(acc.openingBalancePaise));
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');
    setSubmitting(true);

    try {
      const url = editingAccount ? `/api/accounts/${editingAccount._id}` : '/api/accounts';
      const method = editingAccount ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInput,
          openingBalance: openingInput,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(json.error || 'Could not save account.');
        return;
      }
      setModalOpen(false);
      setToast({
        type: 'success',
        message: editingAccount ? 'Account updated.' : 'Account created.',
      });
      await refreshAccounts();
    } catch {
      setFormError('Network error while saving account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (acc) => {
    const nextStatus = acc.status === 'active' ? 'archived' : 'active';
    try {
      const res = await fetch(`/api/accounts/${acc._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: 'error', message: json.error || 'Could not update account status.' });
        return;
      }
      setToast({
        type: 'success',
        message:
          nextStatus === 'archived'
            ? `"${acc.name}" archived.`
            : `"${acc.name}" activated.`,
      });
      await refreshAccounts();
    } catch {
      setToast({ type: 'error', message: 'Network error while updating account.' });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/accounts/${deleteTarget._id}`, { method: 'DELETE' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: 'error', message: json.error || 'Could not delete account.' });
        setDeleteTarget(null);
        return;
      }
      setDeleteTarget(null);
      setToast({ type: 'success', message: `Deleted "${deleteTarget.name}".` });
      await refreshAccounts();
    } catch {
      setToast({ type: 'error', message: 'Network error while deleting account.' });
    } finally {
      setDeleting(false);
    }
  };

  const filteredAccounts = accounts.filter((acc) => {
    if (statusFilter === 'all') return true;
    return acc.status === statusFilter;
  });

  const activeCount = accounts.filter((a) => a.status === 'active').length;
  const archivedCount = accounts.length - activeCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="text-[28px] font-semibold leading-[1.2] tracking-[-0.7px]"
            style={{ color: 'var(--text-ink)' }}
          >
            Accounts
          </h1>
          <p className="mt-1 text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
            Active collective balance:{' '}
            <span className="font-mono-tech font-semibold" style={{ color: 'var(--text-ink)' }}>
              {formatINR(collectiveBalancePaise)}
            </span>
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          <span>New Account</span>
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

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { key: 'all', label: `All (${accounts.length})` },
          { key: 'active', label: `Active (${activeCount})` },
          { key: 'archived', label: `Archived (${archivedCount})` },
        ].map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className="rounded-full px-3.5 py-1.5 text-[12px] font-mono-tech font-medium cursor-pointer min-h-[44px] md:min-h-[32px]"
              style={{
                backgroundColor: active ? 'var(--color-primary)' : 'var(--bg-canvas-soft)',
                color: active ? 'var(--color-on-primary)' : 'var(--text-ink-secondary)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredAccounts.length === 0 ? (
        <div
          className="rounded-[12px] p-8 text-center"
          style={{
            backgroundColor: 'var(--bg-canvas-soft)',
            border: '1px dashed var(--border-hairline-strong)',
          }}
        >
          <Wallet className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--text-ink-muted)' }} />
          <p className="text-[14px] font-medium" style={{ color: 'var(--text-ink)' }}>
            No accounts in this view
          </p>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
            Create a bank, wallet, or cash account to start tracking balances.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAccounts.map((acc) => {
            const isArchived = acc.status === 'archived';
            return (
              <div
                key={acc._id}
                className="rounded-[12px] p-5 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  opacity: isArchived ? 0.8 : 1,
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: isArchived
                            ? 'var(--status-beta)'
                            : 'var(--status-live)',
                        }}
                      />
                      <h2
                        className="text-[17px] font-semibold tracking-[-0.25px] truncate"
                        style={{ color: 'var(--text-ink)' }}
                      >
                        {acc.name}
                      </h2>
                    </div>
                    <span
                      className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-canvas-soft)',
                        color: 'var(--text-ink-muted)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {isArchived ? 'Archived' : 'Active'}
                    </span>
                  </div>

                  <div
                    className="mt-3 font-mono-tech text-[24px] font-bold tracking-[-0.5px] tabular-nums"
                    style={{ color: 'var(--text-ink)' }}
                  >
                    {formatINR(acc.currentBalancePaise)}
                  </div>

                  <dl
                    className="mt-4 pt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px] font-mono-tech"
                    style={{
                      borderTop: '1px solid var(--border-hairline)',
                      color: 'var(--text-ink-muted)',
                    }}
                  >
                    <div className="flex justify-between">
                      <dt>Opening</dt>
                      <dd style={{ color: 'var(--text-ink-secondary)' }}>
                        {formatINR(acc.openingBalancePaise)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Received</dt>
                      <dd style={{ color: 'var(--status-live)' }}>
                        +{formatINR(acc.totalReceivedPaise)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Spent</dt>
                      <dd style={{ color: 'var(--text-ink-secondary)' }}>
                        -{formatINR(acc.totalSpentPaise)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Transfers</dt>
                      <dd style={{ color: 'var(--text-ink-secondary)' }}>
                        +{formatINR(acc.incomingTransfersPaise)} / -
                        {formatINR(acc.outgoingTransfersPaise)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div
                  className="pt-3 flex flex-wrap items-center justify-between gap-2"
                  style={{ borderTop: '1px solid var(--border-hairline)' }}
                >
                  <Link
                    href={`/transactions?accountId=${acc._id}`}
                    className="text-[13px] font-medium"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    History ({acc.transactionCount}) →
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(acc)}
                      className="btn-utility"
                      aria-label={`Edit ${acc.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(acc)}
                      className="btn-utility"
                      aria-label={isArchived ? `Activate ${acc.name}` : `Archive ${acc.name}`}
                    >
                      {isArchived ? (
                        <>
                          <ArchiveRestore className="w-3.5 h-3.5" />
                          <span>Activate</span>
                        </>
                      ) : (
                        <>
                          <Archive className="w-3.5 h-3.5" />
                          <span>Archive</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(acc)}
                      className="btn-utility"
                      aria-label={`Delete ${acc.name}`}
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

      {/* Create / Edit Account Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ backgroundColor: 'rgba(9, 9, 11, 0.45)', backdropFilter: 'blur(4px)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="acc-modal-title"
        >
          <div
            className="w-full sm:max-w-md rounded-t-[16px] sm:rounded-[16px] p-5 sm:p-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              boxShadow: 'var(--shadow-overlay)',
            }}
          >
            <div className="flex items-center justify-between">
              <h2
                id="acc-modal-title"
                className="text-[17px] font-semibold tracking-[-0.25px]"
                style={{ color: 'var(--text-ink)' }}
              >
                {editingAccount ? 'Edit Account' : 'Create Account'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-[6px] cursor-pointer"
                style={{ color: 'var(--text-ink-muted)' }}
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="acc-name"
                  className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
                  style={{ color: 'var(--text-ink-muted)' }}
                >
                  Account Name
                </label>
                <input
                  id="acc-name"
                  type="text"
                  maxLength={80}
                  placeholder="e.g. HDFC Bank, SBI Bank, Cash"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  required
                  className="design-input"
                />
              </div>

              <div>
                <label
                  htmlFor="acc-opening"
                  className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
                  style={{ color: 'var(--text-ink-muted)' }}
                >
                  Opening Balance (INR)
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 font-mono-tech text-[14px]"
                    style={{ color: 'var(--text-ink-muted)' }}
                  >
                    ₹
                  </span>
                  <input
                    id="acc-opening"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={openingInput}
                    onChange={(e) => setOpeningInput(e.target.value)}
                    required
                    className="design-input font-mono-tech pl-7"
                  />
                </div>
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

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="btn-secondary w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                  {submitting
                    ? 'Saving...'
                    : editingAccount
                      ? 'Save Changes'
                      : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Account"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.name}"? Accounts with existing transaction or transfer history cannot be deleted and should be archived instead.`
            : ''
        }
        confirmLabel="Delete Account"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
