import { NextResponse } from 'next/server';
import { createTransaction, listTransactions } from '@/lib/ledger';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError, parseJsonBody } from '@/lib/apiResponse';

export async function GET(request) {
  try {
    const user = await requireAuthUser();
    const { searchParams } = new URL(request.url);
    const data = await listTransactions(user._id, {
      accountId: searchParams.get('accountId') || undefined,
      type: searchParams.get('type') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      search: searchParams.get('search') || undefined,
      sort: searchParams.get('sort') || 'desc',
      page: searchParams.get('page') || 1,
      limit: searchParams.get('limit') || 20,
    });
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuthUser();
    const body = await parseJsonBody(request);
    const result = await createTransaction(user._id, {
      accountId: body.accountId,
      type: body.type,
      amount: body.amount,
      note: body.note ?? '',
      transactionDate: body.transactionDate,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
