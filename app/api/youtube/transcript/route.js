import { YoutubeTranscript } from 'youtube-transcript';

export async function POST(request) {
  const { url } = await request.json();

  const videoId = extractVideoId(url);
  if (!videoId) {
    return Response.json({ error: 'URL không hợp lệ' }, { status: 400 });
  }

  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId, {
      lang: 'en',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });

    const segments = transcript.map(item => ({
      text: item.text,
      start: item.offset / 1000,
      duration: item.duration / 1000
    }));

    return Response.json({ segments });

  } catch (error) {
    console.error('Transcript error:', error.message);
    return Response.json(
      { error: 'Video không có transcript tiếng Anh' },
      { status: 422 }
    );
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