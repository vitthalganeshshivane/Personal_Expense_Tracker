'use client';

import { AlertTriangle, X } from 'lucide-react';

/**
 * DESIGN.md ex-modal-card confirmation dialog for destructive actions.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.45)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="w-full max-w-md rounded-[16px] p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          boxShadow: 'var(--shadow-overlay)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: destructive ? 'var(--status-error)' : 'var(--color-accent)',
              }}
            />
            <h2
              id="confirm-dialog-title"
              className="text-[17px] font-semibold tracking-[-0.25px]"
              style={{ color: 'var(--text-ink)' }}
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="p-1.5 rounded-[6px] cursor-pointer"
            style={{ color: 'var(--text-ink-muted)' }}
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p
          className="mt-3 text-[14px] leading-[1.5]"
          style={{ color: 'var(--text-ink-secondary)' }}
        >
          {message}
        </p>

        {destructive && (
          <div
            className="mt-4 flex items-start gap-2 rounded-[8px] px-3 py-2.5 text-[13px]"
            style={{
              backgroundColor: 'var(--bg-canvas-soft)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-ink-secondary)',
            }}
          >
            <AlertTriangle
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--status-error)' }}
            />
            <span>This action updates your account ledger immediately.</span>
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="btn-secondary w-full sm:w-auto"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="btn-primary w-full sm:w-auto"
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
