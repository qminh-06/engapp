import { Innertube } from 'youtubei.js';

export async function POST(request) {
  const { url } = await request.json();

  const videoId = extractVideoId(url);
  if (!videoId) {
    return Response.json({ error: 'URL không hợp lệ' }, { status: 400 });
  }

  try {
    const yt = await Innertube.create({ retrieve_player: false });
    const info = await yt.getInfo(videoId);
    const transcriptData = await info.getTranscript();

    const segments = transcriptData.transcript.content.body.initial_segments.map(seg => ({
      text: seg.snippet.text,
      start: seg.start_ms / 1000,
      duration: (seg.end_ms - seg.start_ms) / 1000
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