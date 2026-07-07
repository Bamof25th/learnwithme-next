import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import Quiz from '@/models/Quiz';
import { getCurrentUser } from '@/lib/auth';
import { generateQuestions } from '@/lib/openai';

export const maxDuration = 120;

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Please log in first.' }, { status: 401 });

    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No PDF file uploaded.' }, { status: 400 });
    }
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Only PDF files are supported.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default;
    const parsed = await pdfParse(buffer);
    const text = (parsed.text || '').trim();
    if (text.length < 200) {
      return NextResponse.json(
        { error: 'Could not extract enough text from this PDF (it may be scanned images).' },
        { status: 422 }
      );
    }

    const { title, questions } = await generateQuestions(text, 30);

    await dbConnect();
    const quiz = await Quiz.create({
      user: user._id,
      title,
      sourceFileName: file.name,
      questions,
    });

    return NextResponse.json({ quizId: quiz._id, title: quiz.title, questionCount: questions.length });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Quiz generation failed: ' + e.message }, { status: 500 });
  }
}
