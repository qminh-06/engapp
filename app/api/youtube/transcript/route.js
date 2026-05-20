export async function POST(request) {
  const { url } = await request.json();

  const videoId = extractVideoId(url);
  if (!videoId) {
    return Response.json({ error: 'URL không hợp lệ' }, { status: 400 });
  }

  try {
    const apiKey = process.env.YOUTUBE_API_KEY;

    // Bước 1: Lấy danh sách caption tracks
    const listRes = await fetch(
      `https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=${videoId}&key=${apiKey}`
    );
    const listData = await listRes.json();

    if (!listData.items || listData.items.length === 0) {
      return Response.json({ error: 'Video không có caption' }, { status: 422 });
    }

    // Bước 2: Tìm track tiếng Anh
    const enTrack = listData.items.find(
      item => item.snippet.language === 'en' || item.snippet.language === 'en-US'
    ) || listData.items[0];

    const trackId = enTrack.id;

    // Bước 3: Tải nội dung caption (XML)
    const captionRes = await fetch(
      `https://www.googleapis.com/youtube/v3/captions/${trackId}?tfmt=srv3&key=${apiKey}`
    );

    if (!captionRes.ok) {
      // YouTube Data API v3 thường chặn download caption — fallback sang timedtext
      throw new Error('Caption download blocked, trying fallback');
    }

    const xml = await captionRes.text();
    const segments = parseCaption(xml);
    return Response.json({ segments });

  } catch (err) {
    // Fallback: dùng timedtext API (không cần key, public)
    try {
      const fallbackRes = await fetch(
        `https://www.youtube.com/api/timedtext?v=${videoId}&lang=en&fmt=srv3`
      );
      const xml = await fallbackRes.text();

      if (!xml || xml.length < 50) {
        return Response.json({ error: 'Video không có transcript tiếng Anh' }, { status: 422 });
      }

      const segments = parseCaption(xml);
      return Response.json({ segments });

    } catch (fallbackErr) {
      console.error('Transcript error:', fallbackErr.message);
      return Response.json({ error: 'Không lấy được transcript' }, { status: 422 });
    }
  }
}

function parseCaption(xml) {
  const segments = [];
  const regex = /<s t="(\d+)" d="(\d+)"[^>]*>([\s\S]*?)<\/s>/g;
  let match;

  while ((match = regex.exec(xml)) !== null) {
    const start = parseInt(match[1]) / 1000;
    const duration = parseInt(match[2]) / 1000;
    const text = match[3]
      .replace(/<[^>]+>/g, '')           // bỏ HTML tags
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();

    if (text) segments.push({ text, start, duration });
  }

  return segments;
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