'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);

  const dangerRef = useRef(null);
  const cardsRef = useRef([]);
  cardsRef.current = [];
  const addCardRef = (el) => {
    if (el && !cardsRef.current.includes(el)) cardsRef.current.push(el);
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) router.push('/login');
        else setUser(d.user);
      })
      .catch(() => router.push('/login'));
  }, [router]);

  useEffect(() => {
    if (user && cardsRef.current.length) {
      gsap.fromTo(
        cardsRef.current,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power3.out' }
      );
    }
  }, [user]);

  async function changePassword(e) {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (newPassword !== confirmPassword) return setPwError('New passwords do not match.');
    setPwBusy(true);
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    setPwBusy(false);
    if (!res.ok) return setPwError(data.error || 'Could not update password.');
    setPwSuccess('Password updated.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  async function deleteAccount(e) {
    e.preventDefault();
    setDeleteError('');
    if (!window.confirm('This permanently deletes your account, quizzes, and history. Continue?')) return;
    setDeleteBusy(true);
    const res = await fetch('/api/auth/account', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: deletePassword }),
    });
    const data = await res.json().catch(() => ({}));
    setDeleteBusy(false);
    if (!res.ok) {
      setDeleteError(data.error || 'Could not delete account.');
      gsap.fromTo(
        dangerRef.current,
        { x: -8 },
        { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' }
      );
      return;
    }
    router.push('/');
  }

  if (!user) {
    return (
      <div className="card center" style={{ maxWidth: 480, margin: '40px auto' }}>
        <span className="spinner" />
        Loading…
      </div>
    );
  }

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div style={{ maxWidth: 560, margin: '32px auto' }}>
      <div className="card profile-header" ref={addCardRef}>
        <div className="avatar-circle">{initials}</div>
        <div>
          <h1>{user.name}</h1>
          <p className="muted">{user.email}</p>
        </div>
      </div>

      <div className="card" ref={addCardRef}>
        <h2>Change password</h2>
        <form onSubmit={changePassword}>
          <label>Current password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Leave blank if you signed up with GitHub"
          />
          <label>New password (6+ characters)</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <label>Confirm new password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
          {pwError && <p className="error">{pwError}</p>}
          {pwSuccess && <p className="success">{pwSuccess}</p>}
          <button className="btn" disabled={pwBusy}>
            {pwBusy ? 'Saving…' : 'Update password'}
          </button>
        </form>
      </div>

      <div
        className="card danger-zone"
        ref={(el) => {
          addCardRef(el);
          dangerRef.current = el;
        }}
      >
        <h2>Danger zone</h2>
        <p className="muted" style={{ marginBottom: 12 }}>
          Deleting your account permanently removes your quizzes and attempt history. This cannot be undone.
        </p>
        <form onSubmit={deleteAccount}>
          <label>Confirm your password</label>
          <input
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Leave blank if you signed up with GitHub"
          />
          {deleteError && <p className="error">{deleteError}</p>}
          <button className="btn danger" disabled={deleteBusy}>
            {deleteBusy ? 'Deleting…' : 'Delete my account'}
          </button>
        </form>
      </div>
    </div>
  );
}
