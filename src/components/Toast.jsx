'use client';

import { useEffect } from 'react';

/**
 * DESIGN.md ex-toast: compact high-contrast surface with a 6px micro-status dot.
 */
export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onDismiss?.();
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const dotColor =
    toast.type === 'error'
      ? 'var(--status-error)'
      : toast.type === 'info'
        ? 'var(--color-accent)'
        : 'var(--status-live)';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-[8px] shadow-lg max-w-md ml-auto"
      style={{
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-on-primary)',
        fontSize: '13px',
        fontWeight: 500,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: dotColor }}
      />
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="opacity-70 hover:opacity-100 text-xs px-1 cursor-pointer"
        aria-label="Dismiss notification"
      >
        ESC
      </button>
    </div>
  );
}
