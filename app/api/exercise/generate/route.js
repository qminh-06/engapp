export async function POST(request) {
  const { segments } = await request.json();

  if (!segments || segments.length === 0) {
    return Response.json({ error: 'Không có transcript' }, { status: 400 });
  }

  const transcript = segments.map(s => s.text).join(' ');

  const prompt = `You are an English learning assistant. Given this transcript excerpt, create a gap-fill exercise.

TRANSCRIPT:
${transcript}

INSTRUCTIONS:
- Choose exactly 8 words or short phrases (2-3 words max) to blank out
- Target B1-B2 level vocabulary: meaningful words, not articles or prepositions
- Return ONLY a JSON object, no explanation, no markdown, no backticks
- Format exactly like this:

{
  "sentences": [
    {
      "before": "text before the blank",
      "answer": "the blanked word",
      "after": "text after the blank"
    }
  ]
}

Split the transcript into natural sentences. For sentences with no blank, still include them as:
{ "before": "full sentence text", "answer": null, "after": "" }`;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await res.json();
    const raw = data.content[0].text;

    // Bóc JSON ra khỏi markdown nếu Claude vẫn bọc backtick
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const exercise = JSON.parse(cleaned);

    return Response.json({ exercise });
  } catch (err) {
    console.error('Claude error:', err);
    return Response.json({ error: 'Không tạo được bài tập' }, { status: 500 });
  }
}