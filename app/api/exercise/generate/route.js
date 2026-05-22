export async function POST(request) {
  const { segments } = await request.json();

  if (!segments || segments.length === 0) {
    return Response.json({ error: 'Không có transcript' }, { status: 400 });
  }

  const transcript = segments.map(s => s.text).join(' ');

  const prompt = `You are an English learning assistant. Create a gap-fill exercise from this transcript.

TRANSCRIPT:
${transcript}

Return ONLY a JSON object in this EXACT format, no markdown, no backticks:

{
  "sentences": [
    { "before": "text before blank", "answer": "blanked word or phrase", "after": "text after blank" },
    { "before": "sentence with no blank", "answer": null, "after": "" }
  ]
}

Rules:
- Choose exactly 8 meaningful B1-B2 words or short phrases to blank out
- Split all text into natural sentences
- Sentences without blanks use answer: null`;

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
    console.log('=== Gemini raw ===', JSON.stringify(data, null, 2));

    if (!res.ok) {
      return Response.json({ error: data?.error?.message || 'Gemini API failed' }, { status: res.status });
    }

    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) {
      return Response.json({ error: 'Gemini trả về rỗng' }, { status: 500 });
    }

    const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error('JSON parse error:', cleaned);
      return Response.json({ error: 'JSON không hợp lệ', raw: cleaned }, { status: 500 });
    }

    const exercise = parsed.sentences ? parsed : { sentences: parsed };
    return Response.json({ exercise });

  } catch (err) {
    console.error('Gemini error:', err);
    return Response.json({ error: 'Không tạo được bài tập' }, { status: 500 });
  }
}