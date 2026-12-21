'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || 'Could not sign in.');
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError('Network error while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-8">
      <div
        className="w-full max-w-md rounded-[12px] p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          boxShadow: 'var(--shadow-lift)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-7 h-7 rounded-[6px] flex items-center justify-center font-mono-tech text-[12px] font-semibold"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-on-primary)',
            }}
          >
            ₹
          </span>
          <span
            className="text-[15px] font-semibold tracking-[-0.25px]"
            style={{ color: 'var(--text-ink)' }}
          >
            ledger<span style={{ color: 'var(--text-ink-muted)' }}>.in</span>
          </span>
        </div>

        <h1
          className="mt-5 text-[20px] font-semibold tracking-[-0.4px]"
          style={{ color: 'var(--text-ink)' }}
        >
          Sign in to your ledger
        </h1>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
          Access your private multi-account balances and transactions.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="design-input"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="design-input"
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

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <LogIn className="w-4 h-4" />
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <p
          className="mt-5 pt-4 text-center text-[13px]"
          style={{
            borderTop: '1px solid var(--border-hairline)',
            color: 'var(--text-ink-muted)',
          }}
        >
          New here?{' '}
          <Link
            href="/signup"
            className="font-medium"
            style={{ color: 'var(--color-accent)' }}
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
