import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import Quiz from '@/models/Quiz';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbConnect();
  const quizzes = await Quiz.find({ user: user._id })
    .sort({ createdAt: -1 })
    .select('title sourceFileName createdAt questions')
    .lean();
  return NextResponse.json({
    quizzes: quizzes.map((q) => ({
      id: q._id,
      title: q.title,
      sourceFileName: q.sourceFileName,
      createdAt: q.createdAt,
      questionCount: q.questions.length,
    })),
  });
}
