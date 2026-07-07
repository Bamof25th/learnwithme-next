import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { dbConnect } from './db';
import User from '@/models/User';

const COOKIE = 'lwm_token';

export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function setAuthCookie(res, token) {
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.cookies.set(COOKIE, '', { httpOnly: true, maxAge: 0, path: '/' });
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    await dbConnect();
    return await User.findById(payload.sub).lean();
  } catch {
    return null;
  }
}
