import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import Quiz from '@/models/Quiz';
import Attempt from '@/models/Attempt';
import { getCurrentUser } from '@/lib/auth';

// Body: { answers: [{ questionId, chosenIndex }] }
export async function POST(req, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { answers } = await req.json();
    await dbConnect();
    const quiz = await Quiz.findOne({ _id: params.id, user: user._id }).lean();
    if (!quiz) return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });

    const byId = new Map(quiz.questions.map((q) => [q._id.toString(), q]));
    const items = (answers || []).flatMap((a) => {
      const q = byId.get(a.questionId);
      if (!q) return [];
      const chosen = Number.isInteger(a.chosenIndex) ? a.chosenIndex : -1;
      return [{
        question: q.question,
        options: q.options,
        answerIndex: q.answerIndex,
        chosenIndex: chosen,
        correct: chosen === q.answerIndex,
        explanation: q.explanation,
      }];
    });
    const score = items.filter((i) => i.correct).length;

    const attempt = await Attempt.create({
      user: user._id,
      quiz: quiz._id,
      quizTitle: quiz.title,
      score,
      total: items.length,
      items,
    });

    return NextResponse.json({ attemptId: attempt._id, score, total: items.length });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
