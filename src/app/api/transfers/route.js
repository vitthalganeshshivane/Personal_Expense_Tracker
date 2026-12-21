import { NextResponse } from 'next/server';
import { createTransfer, listTransfers } from '@/lib/ledger';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError, parseJsonBody } from '@/lib/apiResponse';

export async function GET(request) {
  try {
    const user = await requireAuthUser();
    const { searchParams } = new URL(request.url);
    const data = await listTransfers(user._id, {
      accountId: searchParams.get('accountId') || undefined,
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
    const result = await createTransfer(user._id, {
      fromAccountId: body.fromAccountId,
      toAccountId: body.toAccountId,
      amount: body.amount,
      note: body.note ?? '',
      transferDate: body.transferDate,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
