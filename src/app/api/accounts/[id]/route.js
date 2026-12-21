import { NextResponse } from 'next/server';
import { deleteAccount, updateAccount } from '@/lib/ledger';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError, parseJsonBody } from '@/lib/apiResponse';

export async function PATCH(request, context) {
  try {
    const user = await requireAuthUser();
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const account = await updateAccount(user._id, id, {
      name: body.name,
      openingBalance: body.openingBalance,
      status: body.status,
    });
    return NextResponse.json({ account });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request, context) {
  try {
    const user = await requireAuthUser();
    const { id } = await context.params;
    const result = await deleteAccount(user._id, id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
