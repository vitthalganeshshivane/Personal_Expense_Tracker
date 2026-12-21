import mongoose from 'mongoose';

export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   */
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Validates a MongoDB ObjectId string.
 * @param {string} id
 * @returns {boolean}
 */
export function isValidObjectId(id) {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

/**
 * Parses and validates a date input (ISO string or YYYY-MM-DD).
 * Normalizes YYYY-MM-DD to UTC noon to avoid timezone day-shift issues.
 * @param {string|Date} value
 * @returns {{ ok: true, date: Date } | { ok: false, error: string }}
 */
export function parseValidDate(value) {
  if (!value) {
    return { ok: false, error: 'Date is required.' };
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return { ok: false, error: 'Invalid date.' };
    }
    return { ok: true, date: value };
  }

  const str = String(value).trim();
  if (!str) {
    return { ok: false, error: 'Date is required.' };
  }

  // Handle YYYY-MM-DD cleanly
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0, 0));
    if (
      date.getUTCFullYear() !== y ||
      date.getUTCMonth() !== m - 1 ||
      date.getUTCDate() !== d
    ) {
      return { ok: false, error: 'Invalid calendar date.' };
    }
    return { ok: true, date };
  }

  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) {
    return { ok: false, error: 'Invalid date format.' };
  }
  return { ok: true, date: parsed };
}

/**
 * Escapes special regex characters in user search strings.
 * @param {string} str
 * @returns {string}
 */
export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
