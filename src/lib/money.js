/**
 * Pure integer-paise financial utilities.
 * All monetary amounts are stored and calculated in integer paise (1 INR = 100 paise)
 * to eliminate floating-point rounding errors.
 */

const AMOUNT_REGEX = /^\d+(?:\.\d{1,2})?$/;

/**
 * Parses a user-supplied rupee amount (string or number) into integer paise.
 * Rejects negative values, >2 decimal places, and malformed inputs.
 * @param {string|number} value
 * @param {{ allowZero?: boolean }} [options]
 * @returns {{ ok: true, paise: number } | { ok: false, error: string }}
 */
export function parseAmountToPaise(value, { allowZero = false } = {}) {
  if (value === null || value === undefined || value === '') {
    return { ok: false, error: 'Amount is required.' };
  }

  const normalized = String(value).trim().replace(/,/g, '');
  if (!AMOUNT_REGEX.test(normalized)) {
    return {
      ok: false,
      error: 'Enter a valid non-negative amount with at most 2 decimal places.',
    };
  }

  const [wholePart, fracPart = ''] = normalized.split('.');
  const paddedFrac = fracPart.padEnd(2, '0');
  const whole = Number.parseInt(wholePart, 10);
  const frac = Number.parseInt(paddedFrac, 10);
  const paise = whole * 100 + frac;

  if (!Number.isSafeInteger(paise)) {
    return { ok: false, error: 'Amount exceeds supported numeric range.' };
  }

  if (!allowZero && paise <= 0) {
    return { ok: false, error: 'Amount must be greater than ₹0.00.' };
  }

  if (allowZero && paise < 0) {
    return { ok: false, error: 'Amount cannot be negative.' };
  }

  return { ok: true, paise };
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer paise into Indian Rupee currency string (e.g., ₹30,000.00).
 * @param {number} paise
 * @returns {string}
 */
export function formatPaiseToINR(paise) {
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

/**
 * Converts integer paise to a plain decimal string for form inputs (e.g. 10050 -> "100.50").
 * @param {number} paise
 * @returns {string}
 */
export function paiseToInputString(paise) {
  const safePaise = Number.isFinite(paise) ? Math.trunc(paise) : 0;
  const whole = Math.floor(safePaise / 100);
  const frac = Math.abs(safePaise % 100);
  return `${whole}.${String(frac).padStart(2, '0')}`;
}

/**
 * Formats using Intl currency helper (kept exported for completeness).
 */
export { inrFormatter };
