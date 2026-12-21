import { NextResponse } from 'next/server';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiResponse';

export async function GET() {
  try {
    const user = await requireAuthUser();
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
