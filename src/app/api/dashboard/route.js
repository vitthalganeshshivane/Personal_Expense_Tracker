import { NextResponse } from 'next/server';
import { getDashboardSummary } from '@/lib/ledger';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiResponse';

export async function GET(request) {
  try {
    const user = await requireAuthUser();
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId') || undefined;
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;

    const data = await getDashboardSummary(user._id, { accountId, startDate, endDate });
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
