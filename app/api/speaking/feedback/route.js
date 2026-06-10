export async function POST(request) {
  const { messages, topic } = await request.json();

  const transcript = messages
    .filter(m => m.role === 'user')
    .map(m => m.content)
    .join('\n');

  const prompt = `Analyze this English speaking practice transcript and give feedback.

Topic: ${topic}
User's messages:
${transcript}

Return ONLY a JSON object, no markdown:
{
  "fluency_score": <number 1-10>,
  "good_point": "<one specific thing they did well, in Vietnamese>",
  "improve_point": "<one specific thing to improve with example, in Vietnamese>",
  "vocabulary_highlights": ["word1", "word2", "word3"]
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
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
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const feedback = JSON.parse(cleaned);

    return Response.json({ feedback });
  } catch (err) {
    console.error('Feedback error:', err);
    return Response.json({ error: 'Không tạo được feedback' }, { status: 500 });
  }
}