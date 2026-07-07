'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function PlayPage() {
  const { id } = useParams();
  const router = useRouter();
  const [quiz, setQuiz] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/quiz/${id}`).then(async (r) => {
      const d = await r.json();
      if (!r.ok) return setError(d.error || 'Failed to load quiz');
      setQuiz(d);
    });
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!quiz) return <p className="muted">Loading quiz…</p>;

  const q = quiz.questions[idx];
  const total = quiz.questions.length;
  const answered = Object.keys(answers).length;

  async function submit() {
    setBusy(true); setError('');
    const payload = {
      answers: quiz.questions.map((qq) => ({
        questionId: qq.id,
        chosenIndex: answers[qq.id] ?? -1,
      })),
    };
    const res = await fetch(`/api/quiz/${id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Submit failed');
    router.push(`/results/${data.attemptId}`);
  }

  return (
    <>
      <h1>{quiz.title}</h1>
      <p className="muted" style={{ marginBottom: 12 }}>
        Question {idx + 1} of {total} · {answered} answered
      </p>
      <div className="progress"><div style={{ width: `${((idx + 1) / total) * 100}%` }} /></div>

      <div className="card">
        <h2>{q.question}</h2>
        {q.options.map((opt, i) => (
          <button
            key={i}
            className={`option ${answers[q.id] === i ? 'selected' : ''}`}
            onClick={() => setAnswers({ ...answers, [q.id]: i })}
          >
            <strong>{String.fromCharCode(65 + i)}.</strong> {opt}
          </button>
        ))}
      </div>

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button className="btn secondary" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
          ← Previous
        </button>
        {idx < total - 1 ? (
          <button className="btn" onClick={() => setIdx(idx + 1)}>Next →</button>
        ) : (
          <button className="btn" disabled={busy} onClick={submit}>
            {busy ? 'Submitting…' : 'Finish & see score'}
          </button>
        )}
      </div>
      {error && <p className="error">{error}</p>}
    </>
  );
}
