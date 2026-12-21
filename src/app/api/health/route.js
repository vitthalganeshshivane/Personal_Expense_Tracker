import { NextResponse } from 'next/server';
import { connectDB, supportsMongoTransactions } from '@/lib/mongodb';
import { handleApiError } from '@/lib/apiResponse';

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({
      ok: true,
      database: 'connected',
      supportsTransactions: supportsMongoTransactions(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
