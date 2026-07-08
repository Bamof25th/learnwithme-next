import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });

    const { currentPassword, newPassword } = await req.json();
    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: 'New password must be 6+ characters.' }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findById(me._id);
    if (user.passwordHash) {
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
      }
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
