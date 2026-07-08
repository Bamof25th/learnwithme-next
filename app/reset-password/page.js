'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (password !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    setError('');
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Reset failed.');
    setDone(true);
    setTimeout(() => router.push('/login'), 1800);
  }

  if (!token) {
    return (
      <div className="card" style={{ maxWidth: 420, margin: '40px auto' }}>
        <h1>Invalid link</h1>
        <p className="muted">This password reset link is missing its token.</p>
        <p style={{ marginTop: 16 }}>
          <Link href="/forgot-password">Request a new link</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '40px auto' }}>
      <h1>Reset password</h1>
      {done ? (
        <p className="success">Password updated — redirecting to login…</p>
      ) : (
        <form onSubmit={submit}>
          <label>New password (6+ characters)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <label>Confirm new password</label>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={busy} style={{ width: '100%' }}>
            {busy ? 'Saving…' : 'Reset password'}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
