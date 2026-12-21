import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';
import { handleApiError, parseJsonBody } from '@/lib/apiResponse';
import { ApiError } from '@/lib/validation';

export async function POST(request) {
  try {
    const body = await parseJsonBody(request);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name) {
      throw new ApiError(400, 'Name is required.');
    }
    if (name.length > 80) {
      throw new ApiError(400, 'Name cannot exceed 80 characters.');
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ApiError(400, 'Please enter a valid email address.');
    }
    if (password.length < 8) {
      throw new ApiError(400, 'Password must be at least 8 characters.');
    }
    if (password.length > 128) {
      throw new ApiError(400, 'Password cannot exceed 128 characters.');
    }

    await connectDB();

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const passwordHash = hashPassword(password);
    const created = await User.create({ name, email, passwordHash });

    const user = {
      _id: String(created._id),
      name: created.name,
      email: created.email,
    };

    const token = createSessionToken(user);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
