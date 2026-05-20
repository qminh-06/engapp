export async function POST(request) {
  const { url } = await request.json();

  const videoId = extractVideoId(url);
  if (!videoId) {
    return Response.json({ error: 'URL không hợp lệ' }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://api.supadata.ai/v1/youtube/transcript?videoId=${videoId}&lang=en`,
      {
        headers: {
          'x-api-key': process.env.SUPADATA_API_KEY
        }
      }
    );

    if (!res.ok) {
      const err = await res.json();
      console.error('Supadata error:', err);
      return Response.json({ error: 'Video không có transcript tiếng Anh' }, { status: 422 });
    }

    const data = await res.json();

    const segments = data.content.map(item => ({
      text: item.text,
      start: item.offset / 1000,
      duration: item.duration / 1000
    }));

    return Response.json({ segments });

  } catch (error) {
    console.error('Transcript error:', error.message);
    return Response.json({ error: 'Không lấy được transcript' }, { status: 422 });
  }
}

function extractVideoId(url) {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}