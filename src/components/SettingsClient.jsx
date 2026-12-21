'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, LogOut, Moon, RefreshCw, Sun } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import Toast from '@/components/Toast';

export default function SettingsClient({ initialHealth, user = null }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [health, setHealth] = useState(initialHealth);
  const [checking, setChecking] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const checkHealth = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) {
        setHealth(json);
        setToast({ type: 'success', message: 'Database connection verified.' });
      } else {
        setHealth({ ok: false, error: json.error || 'Disconnected' });
        setToast({ type: 'error', message: json.error || 'Database check failed.' });
      }
    } catch {
      setHealth({ ok: false, error: 'Network error' });
      setToast({ type: 'error', message: 'Could not reach health endpoint.' });
    } finally {
      setChecking(false);
    }
  };

  const handleExportJson = async () => {
    setExporting(true);
    try {
      const [accRes, txRes, trRes] = await Promise.all([
        fetch('/api/accounts', { cache: 'no-store' }),
        fetch('/api/transactions?limit=100', { cache: 'no-store' }),
        fetch('/api/transfers?limit=100', { cache: 'no-store' }),
      ]);
      if (!accRes.ok || !txRes.ok || !trRes.ok) {
        setToast({ type: 'error', message: 'Failed to export ledger data.' });
        return;
      }
      const [accounts, transactions, transfers] = await Promise.all([
        accRes.json(),
        txRes.json(),
        trRes.json(),
      ]);

      const payload = {
        exportedAt: new Date().toISOString(),
        user: user ? { name: user.name, email: user.email } : null,
        currency: 'INR',
        unit: 'paise',
        accounts: accounts.accounts,
        collectiveBalancePaise: accounts.collectiveBalancePaise,
        transactions: transactions.transactions,
        transfers: transfers.transfers,
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ledger-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setToast({ type: 'success', message: 'Exported ledger JSON.' });
    } catch {
      setToast({ type: 'error', message: 'Export failed.' });
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1
          className="text-[28px] font-semibold leading-[1.2] tracking-[-0.7px]"
          style={{ color: 'var(--text-ink)' }}
        >
          Settings
        </h1>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
          Profile session, appearance preferences, database status, and ledger export.
        </p>
      </div>

      {/* Signed-in Profile */}
      {user && (
        <section
          className="rounded-[12px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div>
            <div className="flex items-center gap-2">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: 'var(--status-live)' }}
              />
              <h2
                className="text-[17px] font-semibold tracking-[-0.25px]"
                style={{ color: 'var(--text-ink)' }}
              >
                {user.name}
              </h2>
            </div>
            <p className="mt-1 font-mono-tech text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
              {user.email}
            </p>
          </div>

          <button type="button" onClick={handleLogout} className="btn-secondary shrink-0">
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </section>
      )}

      {/* Appearance */}
      <section
        className="rounded-[12px] p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div>
          <h2
            className="text-[17px] font-semibold tracking-[-0.25px]"
            style={{ color: 'var(--text-ink)' }}
          >
            Appearance
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
            Switch between Gallery Daylight and Obsidian Dark Mode.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={theme === 'light' ? 'btn-primary' : 'btn-secondary'}
          >
            <Sun className="w-4 h-4" />
            <span>Daylight</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={theme === 'dark' ? 'btn-primary' : 'btn-secondary'}
          >
            <Moon className="w-4 h-4" />
            <span>Obsidian Dark</span>
          </button>
        </div>
      </section>

      {/* Database & Ledger Integrity */}
      <section
        className="rounded-[12px] p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              className="text-[17px] font-semibold tracking-[-0.25px]"
              style={{ color: 'var(--text-ink)' }}
            >
              Database &amp; Ledger Integrity
            </h2>
            <p className="mt-1 text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
              All monetary values are stored as integer paise and strictly isolated per user.
            </p>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            disabled={checking}
            className="btn-utility shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>Verify</span>
          </button>
        </div>

        <div
          className="rounded-[8px] p-4 space-y-2 text-[13px] font-mono-tech"
          style={{
            backgroundColor: 'var(--bg-canvas-soft)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span style={{ color: 'var(--text-ink-muted)' }}>MongoDB Status</span>
            <span className="inline-flex items-center gap-2" style={{ color: 'var(--text-ink)' }}>
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: health?.ok ? 'var(--status-live)' : 'var(--status-error)',
                }}
              />
              {health?.ok ? 'Connected' : health?.error || 'Disconnected'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span style={{ color: 'var(--text-ink-muted)' }}>Multi-Doc Transactions</span>
            <span style={{ color: 'var(--text-ink-secondary)' }}>
              {health?.supportsTransactions
                ? 'Replica Set (ACID Sessions)'
                : 'Standalone (Atomic Single-Doc + Per-Account Locks)'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span style={{ color: 'var(--text-ink-muted)' }}>Tenant Isolation</span>
            <span style={{ color: 'var(--text-ink-secondary)' }}>Strict userId scoping</span>
          </div>
        </div>
      </section>

      {/* Export */}
      <section
        className="rounded-[12px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div>
          <h2
            className="text-[17px] font-semibold tracking-[-0.25px]"
            style={{ color: 'var(--text-ink)' }}
          >
            Export Ledger Snapshot
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-ink-muted)' }}>
            Download your accounts, transactions, and transfers as JSON.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          disabled={exporting}
          className="btn-secondary shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{exporting ? 'Exporting...' : 'Export JSON'}</span>
        </button>
      </section>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
