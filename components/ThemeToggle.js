'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(null);
  const iconRef = useRef(null);

  useEffect(() => {
    setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  }, []);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('lwm-theme', next);
    gsap.fromTo(
      iconRef.current,
      { rotate: 0, scale: 0.6 },
      { rotate: 360, scale: 1, duration: 0.5, ease: 'back.out(2)' }
    );
  }

  if (!theme) return <span className="theme-toggle" style={{ visibility: 'hidden' }} />;

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Toggle color theme">
      <span ref={iconRef}>{theme === 'dark' ? '🌙' : '☀️'}</span>
    </button>
  );
}
