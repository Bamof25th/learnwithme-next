import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import Quiz from '@/models/Quiz';
import { getCurrentUser } from '@/lib/auth';

// Returns up to 20 random questions WITHOUT answers
export async function GET(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbConnect();
  const quiz = await Quiz.findOne({ _id: params.id, user: user._id }).lean();
  if (!quiz) return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });

  const shuffled = [...quiz.questions].sort(() => Math.random() - 0.5).slice(0, 20);
  return NextResponse.json({
    id: quiz._id,
    title: quiz.title,
    questions: shuffled.map((q) => ({
      id: q._id,
      question: q.question,
      options: q.options,
    })),
  });
}

export async function DELETE(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbConnect();
  await Quiz.deleteOne({ _id: params.id, user: user._id });
  return NextResponse.json({ ok: true });
}
