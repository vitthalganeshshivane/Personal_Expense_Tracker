/**
 * Client-safe formatting helpers (mirrors integer-paise formatting from src/lib/money.js).
 */

export function formatINR(paise) {
  const safePaise = Number.isFinite(paise) ? Math.trunc(paise) : 0;
  const sign = safePaise < 0 ? '-' : '';
  const absPaise = Math.abs(safePaise);
  const whole = Math.floor(absPaise / 100);
  const frac = absPaise % 100;
  const formattedWhole = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(whole);
  return `${sign}₹${formattedWhole}.${String(frac).padStart(2, '0')}`;
}

export function paiseToInput(paise) {
  const safePaise = Number.isFinite(paise) ? Math.trunc(paise) : 0;
  const whole = Math.floor(safePaise / 100);
  const frac = Math.abs(safePaise % 100);
  return `${whole}.${String(frac).padStart(2, '0')}`;
}

export function formatDisplayDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function toDateInputValue(dateValue) {
  if (!dateValue) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}
