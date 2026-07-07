export const metadata = { title: 'About Me — LearnWithMe' };

export default function AboutPage() {
  return (
    <div className="card" style={{ maxWidth: 640, margin: '40px auto' }}>
      <h1>About Me</h1>
      <p style={{ margin: '16px 0', lineHeight: 1.7 }}>
        Hi, I&apos;m <strong>Aniket</strong> 👋
      </p>
      <p style={{ marginBottom: 16, lineHeight: 1.7 }}>
        I built <strong>LearnWithMe</strong> because studying from long PDFs is hard —
        turning them into quizzes makes learning active instead of passive. Upload any
        study material and the app generates multiple-choice questions so you can test
        yourself, review solutions, and track how you did.
      </p>
      <p style={{ marginBottom: 16, lineHeight: 1.7 }}>
        This project is built with Next.js, MongoDB, GitHub OAuth + JWT authentication,
        and the OpenAI API for question generation.
      </p>
      <p className="muted">
        {/* Edit this page at app/about/page.js — add your links, photo, and story. */}
        Reach me at: theshowboatgoat@gmail.com
      </p>
    </div>
  );
}
