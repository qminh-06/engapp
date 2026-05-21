'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import YouTube from 'react-youtube';
import { splitIntoChunks } from '@/lib/splitSegments';

export default function ListeningPage() {
  const [url, setUrl] = useState('');
  const [segments, setSegments] = useState([]);
  const [videoId, setVideoId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const playerRef = useRef(null);
  const intervalRef = useRef(null);
  const transcriptRef = useRef(null);
  const router = useRouter();
  const [chunks, setChunks] = useState([]);
  const [selectedChunk, setSelectedChunk] = useState(null);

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
    setVideoId(id);  // hiện player ngay khi có videoId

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
    if (event.data === 1) { // đang play
      startTracking();
    } else {
      stopTracking();
    }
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

  // Auto-scroll đến câu đang active
  useEffect(() => {
    if (activeIndex < 0 || !transcriptRef.current) return;
    const el = transcriptRef.current.querySelector('.active-line');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeIndex]);

  useEffect(() => () => stopTracking(), []);

  return (
    <div className="max-w-5xl mx-auto p-8">
      <button
        onClick={() => router.back()}
        className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1 mb-6"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-semibold mb-6">Luyện nghe với link https://www.youtube.com/watch?v=Ed1vJvwbw4Y&t=469s</h1>

      {/* Input URL */}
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

      {/* Layout 2 cột — chỉ hiện khi có videoId */}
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
          {chunks.length > 0 && !selectedChunk && (
            <div>
              <p className="text-sm text-gray-500 mb-3">
                Chọn 1 đoạn để luyện nghe:
              </p>
              <div className="flex flex-col gap-3">
                {chunks.map((chunk, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedChunk(chunk)}
                    className="text-left border rounded-xl p-4 hover:border-black transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-400">
                        Đoạn {i + 1}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatTime(chunk.start)} · {Math.round(chunk.duration)}s
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2">
                      {chunk.preview}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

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

              <div
                ref={transcriptRef}
                className="flex flex-col gap-1 max-h-[50vh] overflow-y-auto mb-4"
              >
                {selectedChunk.segments.map((seg, i) => {
                  const globalIdx = segments.indexOf(seg);
                  return (
                    <div
                      key={i}
                      className={`flex gap-3 text-sm px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                        activeIndex === globalIdx
                          ? 'active-line bg-green-50 text-green-900 font-medium'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => playerRef.current?.seekTo(seg.start)}
                    >
                      <span className="text-gray-400 w-12 shrink-0">
                        {formatTime(seg.start)}
                      </span>
                      <p>{seg.text}</p>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  const params = new URLSearchParams({
                    videoId,
                    start: selectedChunk.start,
                    duration: selectedChunk.duration,
                  });
                  localStorage.setItem('chunk_segments', JSON.stringify(selectedChunk.segments));
                  router.push(`/exercise?${params.toString()}`);
                }}
                className="w-full bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                Bắt đầu luyện nghe đoạn này →
              </button>
            </div>
          )}

          {chunks.length === 0 && segments.length > 0 && (
            <div
              ref={transcriptRef}
              className="flex flex-col gap-1 max-h-[70vh] overflow-y-auto"
            >
              {segments.map((seg, i) => (
                <div
                  key={i}
                  className={`flex gap-3 text-sm px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    activeIndex === i
                      ? 'active-line bg-green-50 text-green-900 font-medium'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => playerRef.current?.seekTo(seg.start)}
                >
                  <span className="text-gray-400 w-12 shrink-0">
                    {formatTime(seg.start)}
                  </span>
                  <p>{seg.text}</p>
                </div>
              ))}
            </div>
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