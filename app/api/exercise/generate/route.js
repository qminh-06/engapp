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
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3 },
        }),
      }
    );

    const data = await res.json();
    console.log('=== Gemini raw ===', JSON.stringify(data));

    const raw = data.candidates[0].content.parts[0].text;
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const exercise = JSON.parse(cleaned);

    return Response.json({ exercise });
  } catch (err) {
    console.error('Gemini error:', err);
    return Response.json({ error: 'Không tạo được bài tập' }, { status: 500 });
  }
}