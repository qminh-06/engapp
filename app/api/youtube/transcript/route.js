import { YoutubeTranscript } from 'youtube-transcript';

export async function POST(request) {
  const { url } = await request.json();

  // Parse video ID từ URL
  const videoId = extractVideoId(url);
  if (!videoId) {
    return Response.json({ error: 'URL không hợp lệ' }, { status: 400 });
  }

  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId, {
      lang: 'en'
    });

    // Gộp thành mảng câu có timestamp
    const segments = transcript.map(item => ({
      text: item.text,
      start: item.offset / 1000, // convert ms → giây
      duration: item.duration / 1000
    }));

    return Response.json({ segments });

  } catch (error) {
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