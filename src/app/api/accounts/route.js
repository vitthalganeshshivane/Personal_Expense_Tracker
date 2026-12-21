import { NextResponse } from 'next/server';
import { createAccount, getAccountsWithBalances } from '@/lib/ledger';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError, parseJsonBody } from '@/lib/apiResponse';

export async function GET(request) {
  try {
    const user = await requireAuthUser();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const data = await getAccountsWithBalances(user._id, { status });
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuthUser();
    const body = await parseJsonBody(request);
    const account = await createAccount(user._id, {
      name: body.name,
      openingBalance: body.openingBalance,
    });
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
