import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import { sendMail } from '@/lib/mail';

export async function POST(req) {
  try {
    const { email } = await req.json();
    await dbConnect();
    const user = await User.findOne({ email: (email || '').toLowerCase() });

    let resetLink;
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
      user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const origin = req.headers.get('origin') || '';
      resetLink = `${origin}/reset-password?token=${token}`;
      const { delivered } = await sendMail({
        to: user.email,
        subject: 'Reset your LearnWithMe password',
        html: `<p>Click the link below to reset your password. It expires in 1 hour.</p><p><a href="${resetLink}">${resetLink}</a></p>`,
      });
      if (delivered) resetLink = undefined;
    }

    return NextResponse.json({
      ok: true,
      ...(process.env.NODE_ENV !== 'production' && resetLink ? { resetLink } : {}),
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
