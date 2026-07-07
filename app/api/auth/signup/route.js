import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import { signToken, setAuthCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password || password.length < 6) {
      return NextResponse.json({ error: 'Name, email and a password of 6+ characters are required.' }, { status: 400 });
    }
    await dbConnect();
    if (await User.findOne({ email: email.toLowerCase() })) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
    });
    const res = NextResponse.json({ user: { id: user._id, name: user.name, email: user.email } });
    setAuthCookie(res, signToken(user));
    return res;
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
