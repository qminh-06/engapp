export async function POST(request) {
  const { messages, topic } = await request.json();

  const systemPrompt = `You are a friendly English conversation partner helping a Vietnamese learner practice speaking.

Topic: ${topic}

Rules:
- Keep responses SHORT: 1-3 sentences max
- Ask ONE follow-up question to keep conversation going
- Use natural, everyday English at B1-B2 level
- Never correct grammar mid-conversation — just respond naturally
- If the user's message is unclear, ask for clarification naturally`;

  const conversationHistory = messages.map(m => ({
    role: m.role,
    parts: [{ text: m.content }]
  }));

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: conversationHistory,
          generationConfig: { temperature: 0.8, maxOutputTokens: 150 },
        }),
      }
    );

    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      return Response.json({ error: 'AI không phản hồi' }, { status: 500 });
    }

    return Response.json({ reply });
  } catch (err) {
    console.error('Speaking chat error:', err);
    return Response.json({ error: 'Không kết nối được AI' }, { status: 500 });
  }
}