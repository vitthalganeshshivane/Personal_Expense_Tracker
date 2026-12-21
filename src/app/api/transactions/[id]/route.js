import { NextResponse } from 'next/server';
import { deleteTransaction, updateTransaction } from '@/lib/ledger';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError, parseJsonBody } from '@/lib/apiResponse';

export async function PATCH(request, context) {
  try {
    const user = await requireAuthUser();
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const result = await updateTransaction(user._id, id, {
      accountId: body.accountId,
      type: body.type,
      amount: body.amount,
      note: body.note,
      transactionDate: body.transactionDate,
    });
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request, context) {
  try {
    const user = await requireAuthUser();
    const { id } = await context.params;
    const result = await deleteTransaction(user._id, id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
