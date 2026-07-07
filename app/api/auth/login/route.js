import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import { signToken, setAuthCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    await dbConnect();
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user || !user.passwordHash || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    const res = NextResponse.json({ user: { id: user._id, name: user.name, email: user.email } });
    setAuthCookie(res, signToken(user));
    return res;
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
