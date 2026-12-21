import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from '@/lib/auth';
import { handleApiError, parseJsonBody } from '@/lib/apiResponse';
import { ApiError } from '@/lib/validation';

export async function POST(request) {
  try {
    const body = await parseJsonBody(request);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required.');
    }

    await connectDB();
    const userDoc = await User.findOne({ email }).lean();
    if (!userDoc || !verifyPassword(password, userDoc.passwordHash)) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const user = {
      _id: String(userDoc._id),
      name: userDoc.name,
      email: userDoc.email,
    };

    const token = createSessionToken(user);
    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
