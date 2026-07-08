import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import Quiz from '@/models/Quiz';
import Attempt from '@/models/Attempt';
import { getCurrentUser, clearAuthCookie } from '@/lib/auth';

export async function DELETE(req) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });

    const { password } = await req.json().catch(() => ({}));
    await dbConnect();
    const user = await User.findById(me._id);
    if (user.passwordHash) {
      if (!password || !(await bcrypt.compare(password, user.passwordHash))) {
        return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
      }
    }

    await Promise.all([
      Quiz.deleteMany({ user: user._id }),
      Attempt.deleteMany({ user: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    const res = NextResponse.json({ ok: true });
    clearAuthCookie(res);
    return res;
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
