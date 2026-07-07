import OpenAI from 'openai';

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

export async function generateQuestions(text, count = 30) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const source = text.slice(0, 60000);

  const completion = await client.chat.completions.create({
    model: MODEL,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: 'You are a quiz generator. Always return valid JSON only.',
      },
      {
        role: 'user',
        content: `Based ONLY on the study material below, write up to ${count} multiple-choice questions (fewer if the material is short). Each question has exactly 4 options and one correct answer, plus a one-sentence explanation.

Return JSON in this shape:
{"title": "short quiz title", "questions": [{"question": "...", "options": ["...","...","...","..."], "answerIndex": 0, "explanation": "..."}]}

STUDY MATERIAL:
${source}`,
      },
    ],
  });

  const data = JSON.parse(completion.choices[0].message.content);

  const questions = (data.questions || []).filter(
    (q) =>
      q.question &&
      Array.isArray(q.options) &&
      q.options.length === 4 &&
      Number.isInteger(q.answerIndex) &&
      q.answerIndex >= 0 &&
      q.answerIndex < 4
  );
  if (!questions.length) throw new Error('Model returned no usable questions');
  return { title: data.title || 'Generated Quiz', questions };
}
