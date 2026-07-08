'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Something went wrong.');
    setSent(true);
    if (data.resetLink) setDevLink(data.resetLink);
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '40px auto' }}>
      <h1>Forgot password</h1>
      <p className="muted" style={{ marginBottom: 16 }}>
        Enter your email and we&rsquo;ll send you a link to reset your password.
      </p>
      {sent ? (
        <>
          <p className="success">If an account exists for that email, a reset link is on its way.</p>
          {devLink && (
            <p className="muted" style={{ wordBreak: 'break-all', marginTop: 8 }}>
              No SMTP configured — dev link: <a href={devLink}>{devLink}</a>
            </p>
          )}
        </>
      ) : (
        <form onSubmit={submit}>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={busy} style={{ width: '100%' }}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="muted" style={{ marginTop: 16 }}>
        <Link href="/login">Back to login</Link>
      </p>
    </div>
  );
}
