import { NextResponse } from 'next/server';
import { ApiError } from '@/lib/validation';

/**
 * Safely parses JSON request body, throwing a clean 400 ApiError on malformed JSON.
 * @param {Request} request
 */
export async function parseJsonBody(request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, 'Invalid JSON request body.');
  }
}

/**
 * Maps known errors to safe, user-readable HTTP responses without leaking internals.
 * @param {unknown} error
 */
export function handleApiError(error) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error && typeof error === 'object') {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors || {})[0]?.message || 'Validation failed.';
      return NextResponse.json({ error: firstMsg }, { status: 400 });
    }
    if (error.name === 'CastError') {
      return NextResponse.json({ error: 'Invalid identifier format.' }, { status: 400 });
    }
    if (
      error.name === 'MongoServerSelectionError' ||
      error.name === 'MongoNetworkError' ||
      (typeof error.message === 'string' && error.message.includes('MONGODB_URI'))
    ) {
      return NextResponse.json(
        { error: 'Database connection unavailable. Please check MongoDB configuration.' },
        { status: 503 }
      );
    }
  }

  console.error('[API Error]', error?.message || error);
  return NextResponse.json(
    { error: 'An unexpected server error occurred.' },
    { status: 500 }
  );
}
