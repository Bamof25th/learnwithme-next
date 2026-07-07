'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function ResultsPage() {
  const { id } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/attempt/${id}`).then(async (r) => {
      const d = await r.json();
      if (!r.ok) return setError(d.error || 'Failed to load results');
      setAttempt(d);
    });
  }, [id]);

  async function downloadPdf() {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    const W = doc.internal.pageSize.getWidth();
    const margin = 15;
    let y = 20;

    const line = (text, size = 11, style = 'normal') => {
      doc.setFontSize(size);
      doc.setFont('helvetica', style);
      const rows = doc.splitTextToSize(text, W - margin * 2);
      for (const row of rows) {
        if (y > 280) { doc.addPage(); y = 20; }
        doc.text(row, margin, y);
        y += size * 0.5;
      }
      y += 2;
    };

    line(attempt.quizTitle, 16, 'bold');
    line(`Score: ${attempt.score} / ${attempt.total} (${Math.round((attempt.score / Math.max(attempt.total, 1)) * 100)}%)`, 13, 'bold');
    line(`Date: ${new Date(attempt.createdAt).toLocaleString()}`, 10);
    y += 4;

    attempt.items.forEach((it, i) => {
      line(`${i + 1}. ${it.question}`, 12, 'bold');
      it.options.forEach((opt, j) => {
        const tag = j === it.answerIndex ? ' (correct)' : j === it.chosenIndex ? ' (your answer)' : '';
        line(`   ${String.fromCharCode(65 + j)}. ${opt}${tag}`, 10);
      });
      line(`   Result: ${it.correct ? 'Correct' : it.chosenIndex < 0 ? 'Skipped' : 'Wrong'}`, 10, 'bold');
      if (it.explanation) line(`   Explanation: ${it.explanation}`, 10, 'italic');
      y += 3;
    });

    doc.save(`${attempt.quizTitle.replace(/[^a-z0-9]+/gi, '_')}_results.pdf`);
  }

  if (error) return <p className="error">{error}</p>;
  if (!attempt) return <p className="muted">Loading results…</p>;

  const pct = Math.round((attempt.score / Math.max(attempt.total, 1)) * 100);

  return (
    <>
      <div className="card center">
        <h1>{attempt.quizTitle}</h1>
        <div className="score-big" style={{ color: pct >= 60 ? 'var(--green)' : 'var(--red)' }}>
          {attempt.score} / {attempt.total}
        </div>
        <p className="muted">{pct}% correct</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button className="btn" onClick={downloadPdf}>⬇ Download quiz + answers (PDF)</button>
          <Link className="btn secondary" href="/">Back home</Link>
        </div>
      </div>

      <h2 style={{ margin: '20px 0 12px' }}>Solutions</h2>
      {attempt.items.map((it, i) => (
        <div className="card" key={i}>
          <p style={{ marginBottom: 10 }}>
            <span className="badge">{i + 1}</span> <strong>{it.question}</strong>
          </p>
          {it.options.map((opt, j) => {
            let cls = 'option';
            if (j === it.answerIndex) cls += ' correct';
            else if (j === it.chosenIndex) cls += ' wrong';
            return (
              <div key={j} className={cls} style={{ cursor: 'default' }}>
                <strong>{String.fromCharCode(65 + j)}.</strong> {opt}
                {j === it.answerIndex && ' ✓'}
                {j === it.chosenIndex && j !== it.answerIndex && ' ✗ your answer'}
              </div>
            );
          })}
          {it.chosenIndex < 0 && <p className="muted">You skipped this question.</p>}
          {it.explanation && <p className="muted" style={{ marginTop: 8 }}>💡 {it.explanation}</p>}
        </div>
      ))}
    </>
  );
}
