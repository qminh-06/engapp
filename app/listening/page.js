'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import YouTube from 'react-youtube';
import { splitIntoChunks } from '@/lib/splitSegments';
import ClickableTranscript from '@/components/ClickableTranscript';

export default function ListeningPage() {
  const [url, setUrl] = useState('');
  const [segments, setSegments] = useState([]);
  const [videoId, setVideoId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const playerRef = useRef(null);
  const intervalRef = useRef(null);
  const router = useRouter();
  const [chunks, setChunks] = useState([]);
  const [selectedChunk, setSelectedChunk] = useState(null);

  useEffect(() => {
    const savedVideoId = sessionStorage.getItem('listening_videoId');
    if (!savedVideoId) return;

    setUrl(sessionStorage.getItem('listening_url') || '');
    setVideoId(savedVideoId);
    setChunks(JSON.parse(sessionStorage.getItem('listening_chunks') || '[]'));
    setSegments(JSON.parse(sessionStorage.getItem('listening_segments') || '[]'));
    setSelectedChunk(JSON.parse(sessionStorage.getItem('listening_selectedChunk') || 'null'));

    sessionStorage.removeItem('listening_url');
    sessionStorage.removeItem('listening_videoId');
    sessionStorage.removeItem('listening_chunks');
    sessionStorage.removeItem('listening_segments');
    sessionStorage.removeItem('listening_selectedChunk');
  }, []);

  function parseVideoId(url) {
    const match = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  }

  async function handleSubmit() {
    const id = parseVideoId(url);
    if (!id) { setError('URL không hợp lệ'); return; }

    setLoading(true);
    setError('');
    setSegments([]);
    setVideoId(id);

    const res = await fetch('/api/youtube/transcript', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) { setError(data.error); return; }
    setSegments(data.segments);
    const generatedChunks = splitIntoChunks(data.segments);
    setChunks(generatedChunks);
  }

  function onPlayerReady(event) {
    playerRef.current = event.target;
  }

  function onStateChange(event) {
    if (event.data === 1) startTracking();
    else stopTracking();
  }

  function startTracking() {
    stopTracking();
    intervalRef.current = setInterval(() => {
      if (!playerRef.current) return;
      const currentTime = playerRef.current.getCurrentTime();
      const idx = segments.findIndex((seg, i) => {
        const next = segments[i + 1];
        const end = next ? next.start : seg.start + seg.duration;
        return currentTime >= seg.start - 0.3 && currentTime < end;
      });
      setActiveIndex(idx);
    }, 500);
  }

  function stopTracking() {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }

  useEffect(() => () => stopTracking(), []);

  // Tính activeIndex trong chunk (local index)
  const chunkActiveIndex = selectedChunk
    ? selectedChunk.segments.findIndex((seg) => segments.indexOf(seg) === activeIndex)
    : -1;

  return (
    <div className="max-w-5xl mx-auto p-8">
      <button
        onClick={() => router.back()}
        className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1 mb-6"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-semibold mb-6">Luyện nghe</h1>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="Dán link YouTube vào đây..."
          className="flex-1 border rounded-lg px-4 py-2 text-sm"
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !url}
          className="bg-black text-white px-5 py-2 rounded-lg text-sm disabled:opacity-40"
        >
          {loading ? 'Đang tải...' : 'Phân tích'}
        </button>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {videoId && (
        <div className="grid grid-cols-2 gap-6 items-start">
          <div className="sticky top-4">
            <YouTube
              videoId={videoId}
              onReady={onPlayerReady}
              onStateChange={onStateChange}
              opts={{
                width: '100%',
                height: '280',
                playerVars: { autoplay: 0, mute: 0, playsinline: 1 }
              }}
            />
          </div>

          <div className="flex flex-col gap-4">
            {/* Chọn đoạn */}
            {chunks.length > 0 && !selectedChunk && (
              <div>
                <p className="text-sm text-gray-500 mb-3">Chọn 1 đoạn để luyện nghe:</p>
                <div className="flex flex-col gap-3">
                  {chunks.map((chunk, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedChunk(chunk)}
                      className="text-left border rounded-xl p-4 hover:border-black transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-400">Đoạn {i + 1}</span>
                        <span className="text-xs text-gray-400">
                          {formatTime(chunk.start)} · {Math.round(chunk.duration)}s
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-2">{chunk.preview}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Đoạn đã chọn — dùng ClickableTranscript */}
            {selectedChunk && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium">
                    Đoạn đã chọn · {Math.round(selectedChunk.duration)}s
                  </p>
                  <button
                    onClick={() => setSelectedChunk(null)}
                    className="text-xs text-gray-400 hover:text-gray-600"
                  >
                    ← Chọn lại
                  </button>
                </div>

                <div className="max-h-[50vh] overflow-y-auto mb-4">
                  <ClickableTranscript
                    segments={selectedChunk.segments}
                    activeIndex={chunkActiveIndex}
                    onSeek={(t) => playerRef.current?.seekTo(t)}
                  />
                </div>

                <button
                  onClick={() => {
                    const params = new URLSearchParams({
                      videoId,
                      start: selectedChunk.start,
                      duration: selectedChunk.duration,
                    });
                    localStorage.setItem('chunk_segments', JSON.stringify(selectedChunk.segments));

                    // Thêm 3 dòng này
                    sessionStorage.setItem('listening_url', url);
                    sessionStorage.setItem('listening_videoId', videoId);
                    sessionStorage.setItem('listening_chunks', JSON.stringify(chunks));
                    sessionStorage.setItem('listening_segments', JSON.stringify(segments));
                    sessionStorage.setItem('listening_selectedChunk', JSON.stringify(selectedChunk));

                    router.push(`/exercise?${params.toString()}`);
                  }}
                  className="w-full bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  Bắt đầu luyện nghe đoạn này →
                </button>
              </div>
            )}

            {/* Fallback: chưa chia được chunk */}
            {chunks.length === 0 && segments.length > 0 && (
              <ClickableTranscript
                segments={segments}
                activeIndex={activeIndex}
                onSeek={(t) => playerRef.current?.seekTo(t)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}