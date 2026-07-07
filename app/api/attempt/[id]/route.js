import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import Attempt from '@/models/Attempt';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbConnect();
  const attempt = await Attempt.findOne({ _id: params.id, user: user._id }).lean();
  if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
  return NextResponse.json({
    id: attempt._id,
    quizTitle: attempt.quizTitle,
    score: attempt.score,
    total: attempt.total,
    items: attempt.items,
    createdAt: attempt.createdAt,
  });
}
