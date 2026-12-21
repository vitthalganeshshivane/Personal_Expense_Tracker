'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || 'Could not create account.');
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError('Network error while creating account.');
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
          Create your account
        </h1>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-ink-secondary)' }}>
          Your accounts, balances, and transactions are strictly isolated to your profile.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="signup-name"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              maxLength={80}
              placeholder="Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="design-input"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Email
            </label>
            <input
              id="signup-email"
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
              htmlFor="signup-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Password (min 8 chars)
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="design-input"
            />
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="block text-[11px] font-semibold uppercase tracking-[0.65px] mb-1.5"
              style={{ color: 'var(--text-ink-muted)' }}
            >
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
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
            <UserPlus className="w-4 h-4" />
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
          </button>
        </form>

        <p
          className="mt-5 pt-4 text-center text-[13px]"
          style={{
            borderTop: '1px solid var(--border-hairline)',
            color: 'var(--text-ink-muted)',
          }}
        >
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium"
            style={{ color: 'var(--color-accent)' }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
