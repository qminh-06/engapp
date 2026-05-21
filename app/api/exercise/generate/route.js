export async function POST(request) {
  const { segments } = await request.json();

  if (!segments || segments.length === 0) {
    return Response.json(
      { error: 'Không có transcript' },
      { status: 400 }
    );
  }

  const transcript = segments.map(s => s.text).join(' ');

  const prompt = `You are an English learning assistant. Given this transcript excerpt, create a gap-fill exercise.

TRANSCRIPT:
${transcript}

INSTRUCTIONS:
- Choose exactly 8 words or short phrases (2-3 words max) to blank out
- Target B1-B2 level vocabulary
- Return ONLY valid JSON
- No markdown
- No backticks`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.3,
          },
        }),
      }
    );

    const data = await res.json();

    console.log('=== Gemini raw ===');
    console.log(JSON.stringify(data, null, 2));

    // Handle API errors
    if (!res.ok) {
      return Response.json(
        {
          error:
            data?.error?.message ||
            'Gemini API failed',
        },
        { status: res.status }
      );
    }

    // Safe optional chaining
    const raw =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!raw) {
      return Response.json(
        {
          error: 'Gemini returned empty response',
        },
        { status: 500 }
      );
    }

    const cleaned = raw
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    let exercise;

    try {
      exercise = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('JSON parse error:', cleaned);

      return Response.json(
        {
          error: 'Gemini trả JSON không hợp lệ',
          raw: cleaned,
        },
        { status: 500 }
      );
    }
    const parsed = JSON.parse(cleaned);

    // Gemini có thể trả array hoặc object
    const items = Array.isArray(parsed)
    ? parsed
    : parsed.sentences || [];

    const sentences = items.map(item => {
    const parts = (item.blanked_text || '').split('___');

    return {
        before: parts[0] || '',
        answer: item.answer || '',
        after: parts[1] || '',
    };
    });

    return Response.json({
    exercise: {
        sentences,
    },
    });
  } catch (err) {
    console.error('Gemini error:', err);

    return Response.json(
      { error: 'Không tạo được bài tập' },
      { status: 500 }
    );
  }
}