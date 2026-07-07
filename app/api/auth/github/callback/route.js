import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import { signToken, setAuthCookie } from '@/lib/auth';

export async function GET(req) {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  try {
    const code = new URL(req.url).searchParams.get('code');
    if (!code) return NextResponse.redirect(`${base}/login?error=oauth`);

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    const { access_token } = await tokenRes.json();
    if (!access_token) return NextResponse.redirect(`${base}/login?error=oauth`);

    const gh = { Authorization: `Bearer ${access_token}`, Accept: 'application/vnd.github+json' };
    const profile = await (await fetch('https://api.github.com/user', { headers: gh })).json();
    let email = profile.email;
    if (!email) {
      const emails = await (await fetch('https://api.github.com/user/emails', { headers: gh })).json();
      email = (Array.isArray(emails) && (emails.find((e) => e.primary)?.email || emails[0]?.email)) || `${profile.id}@users.noreply.github.com`;
    }

    await dbConnect();
    let user = await User.findOne({ $or: [{ githubId: String(profile.id) }, { email: email.toLowerCase() }] });
    if (!user) {
      user = await User.create({
        name: profile.name || profile.login,
        email: email.toLowerCase(),
        githubId: String(profile.id),
        avatar: profile.avatar_url,
      });
    } else if (!user.githubId) {
      user.githubId = String(profile.id);
      user.avatar = user.avatar || profile.avatar_url;
      await user.save();
    }

    const res = NextResponse.redirect(base);
    setAuthCookie(res, signToken(user));
    return res;
  } catch {
    return NextResponse.redirect(`${base}/login?error=oauth`);
  }
}
