'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, [pathname]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/login');
  }

  return (
    <nav className="nav">
      <Link href="/" className="brand">📚 LearnWithMe</Link>
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
      <span className="spacer" />
      {user ? (
        <>
          <span className="muted">Hi, {user.name}</span>
          <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>Logout</a>
        </>
      ) : (
        <>
          <Link href="/login">Login</Link>
          <Link href="/signup">Sign up</Link>
        </>
      )}
    </nav>
  );
}
