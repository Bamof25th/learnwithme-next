'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Carousel from '@/components/Carousel';

export default function HomePage() {
  const [user, setUser] = useState(undefined);
  const [quizzes, setQuizzes] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d) => {
      setUser(d.user);
      if (d.user) loadQuizzes();
    });
  }, []);

  function loadQuizzes() {
    fetch('/api/quizzes').then((r) => r.json()).then((d) => setQuizzes(d.quizzes || []));
  }

  async function upload(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) return setError('Please choose a PDF file.');
    setBusy(true); setError('');
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/quiz/generate', { method: 'POST', body: fd });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Generation failed');
    router.push(`/play/${data.quizId}`);
  }

  async function removeQuiz(id) {
    await fetch(`/api/quiz/${id}`, { method: 'DELETE' });
    loadQuizzes();
  }

  if (user === undefined) return <p className="muted">Loading…</p>;

  if (!user) {
    return (
      <div className="hero">
        <div className="hero-inner">
          <span className="eyebrow">AI-powered studying</span>
          <h1>Turn any PDF into a quiz</h1>
          <p className="lead">
            Upload your study material, get AI-generated multiple-choice questions, and test yourself — instantly.
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Link className="btn" href="/signup">Get started free</Link>
            <Link className="btn secondary" href="/login">Log in</Link>
          </div>
        </div>

        <Carousel>
          <div className="feature-slide">
            <span className="feature-icon">📄</span>
            <h3>Upload any PDF</h3>
            <p>Drop in lecture notes, textbooks, or research papers — no formatting needed.</p>
          </div>
          <div className="feature-slide">
            <span className="feature-icon">✨</span>
            <h3>AI builds your quiz</h3>
            <p>We read the material and generate targeted multiple-choice questions in seconds.</p>
          </div>
          <div className="feature-slide">
            <span className="feature-icon">🎯</span>
            <h3>Test yourself</h3>
            <p>Answer at your own pace and get instant feedback with explanations.</p>
          </div>
          <div className="feature-slide">
            <span className="feature-icon">📈</span>
            <h3>Track your progress</h3>
            <p>Revisit past quizzes and attempts to see how your understanding improves.</p>
          </div>
        </Carousel>
      </div>
    );
  }

  return (
    <>
      <h1>Upload a PDF</h1>
      <p className="muted" style={{ marginBottom: 16 }}>
        We&apos;ll read it and generate multiple-choice questions for you.
      </p>
      <div
        className={`dropzone ${drag ? 'drag' : ''}`}
        onClick={() => !busy && fileRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]); }}
      >
        {busy ? (
          <p><span className="spinner" />Generating your quiz — this can take up to a minute…</p>
        ) : (
          <>
            <p style={{ fontSize: 34 }}>📄</p>
            <p>Drag &amp; drop a PDF here, or click to browse</p>
          </>
        )}
        <input
          ref={fileRef} type="file" accept="application/pdf" hidden
          onChange={(e) => upload(e.target.files[0])}
        />
      </div>
      {error && <p className="error">{error}</p>}

      {quizzes.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <h2>Your quizzes</h2>
          {quizzes.map((q) => (
            <div className="quiz-item" key={q.id}>
              <div>
                <div>{q.title}</div>
                <div className="muted">
                  {q.sourceFileName} · {q.questionCount} questions · {new Date(q.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="row">
                <Link className="btn" href={`/play/${q.id}`}>Play</Link>
                <button className="btn danger" onClick={() => removeQuiz(q.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
