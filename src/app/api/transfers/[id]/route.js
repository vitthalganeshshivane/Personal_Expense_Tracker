import { NextResponse } from 'next/server';
import { deleteTransfer } from '@/lib/ledger';
import { requireAuthUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiResponse';

export async function DELETE(_request, context) {
  try {
    const user = await requireAuthUser();
    const { id } = await context.params;
    const result = await deleteTransfer(user._id, id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
