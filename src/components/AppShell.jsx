'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeftRight,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Moon,
  Settings,
  Sun,
  Wallet,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: ListOrdered },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
  { href: '/transfers', label: 'Transfers', icon: ArrowLeftRight },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function AppShell({ children, user = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const isAuthRoute = pathname === '/login' || pathname === '/signup';

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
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
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Glassmorphic Sticky Top Bar (56px, 12px backdrop blur) */}
      <header
        className="sticky top-0 z-40 h-14 w-full"
        style={{
          backgroundColor: 'var(--bg-surface-glass)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href={user ? '/' : '/login'}
            className="flex items-center gap-2.5 shrink-0 min-h-[44px] md:min-h-[36px]"
            style={{ color: 'var(--text-ink)' }}
          >
            <span
              className="w-7 h-7 rounded-[6px] flex items-center justify-center font-mono-tech text-[12px] font-semibold"
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-on-primary)',
              }}
            >
              ₹
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.25px]">
              ledger<span style={{ color: 'var(--text-ink-muted)' }}>.in</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          {user && !isAuthRoute && (
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[14px] transition-colors min-h-[36px]"
                    style={{
                      color: active ? 'var(--text-ink)' : 'var(--text-ink-secondary)',
                      backgroundColor: active ? 'var(--color-accent-soft)' : 'transparent',
                      fontWeight: active ? 600 : 400,
                      borderBottom: active ? '2px solid var(--color-accent)' : '2px solid transparent',
                    }}
                  >
                    <Icon
                      className="w-4 h-4"
                      style={{ color: active ? 'var(--color-accent)' : 'var(--text-ink-muted)' }}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right Controls: User + Logout + Theme Toggle */}
          <div className="flex items-center gap-2">
            {user && !isAuthRoute && (
              <>
                <span
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-mono-tech"
                  style={{
                    backgroundColor: 'var(--bg-canvas-soft)',
                    color: 'var(--text-ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--status-live)' }}
                  />
                  <span className="max-w-[140px] truncate">{user.name}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="btn-utility"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Daylight mode' : 'Switch to Obsidian dark mode'}
              className="w-11 h-11 md:w-8 md:h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(24, 24, 27, 0.05)',
                color: 'var(--text-ink)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {children}
      </main>

      {/* Desktop Footer */}
      <footer
        className="hidden md:block w-full mt-auto"
        style={{
          backgroundColor: 'var(--bg-canvas-soft)',
          borderTop: '1px solid var(--border-hairline)',
          color: 'var(--text-ink-muted)',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex items-center justify-between text-[13px]">
          <span>Personal Multi-Account Expense Tracker — Tenant-Isolated Integer Paise Ledger</span>
          <span className="font-mono-tech text-[12px]">INR (₹) · MongoDB</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (≤767px) */}
      {user && !isAuthRoute && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5"
          style={{
            backgroundColor: 'var(--bg-surface-glass)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderTop: '1px solid var(--border-hairline)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] text-[11px]"
                style={{
                  color: active ? 'var(--color-accent)' : 'var(--text-ink-muted)',
                  fontWeight: active ? 600 : 500,
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full px-1">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
