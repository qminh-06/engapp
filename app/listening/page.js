'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import YouTube from 'react-youtube';
import { splitIntoChunks } from '@/lib/splitSegments';
import ClickableTranscript from '@/components/ClickableTranscript';
import Reveal from '@/components/motion/Reveal';
import { revealIn } from '@/lib/anim';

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
  const chunksRef = useRef(null);

  useEffect(() => {
    if (chunks.length > 0) {
      revealIn(chunksRef.current, { selector: '.chunk-item', y: 16, staggerDelay: 70 });
    }
  }, [chunks]);

  useEffect(() => {
    const savedVideoId = sessionStorage.getItem('listening_videoId');
    if (!savedVideoId) return;

    queueMicrotask(() => {
      setUrl(sessionStorage.getItem('listening_url') || '');
      setVideoId(savedVideoId);
      setChunks(JSON.parse(sessionStorage.getItem('listening_chunks') || '[]'));
      setSegments(JSON.parse(sessionStorage.getItem('listening_segments') || '[]'));
      setSelectedChunk(JSON.parse(sessionStorage.getItem('listening_selectedChunk') || 'null'));
    });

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
    setChunks([]);
    setSelectedChunk(null);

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

  const chunkActiveIndex = selectedChunk
    ? selectedChunk.segments.findIndex((seg) => segments.indexOf(seg) === activeIndex)
    : -1;

  function handleGoToExercise() {
    const params = new URLSearchParams({
      videoId,
      start: selectedChunk.start,
      duration: selectedChunk.duration,
    });
    localStorage.setItem('chunk_segments', JSON.stringify(selectedChunk.segments));
    sessionStorage.setItem('listening_url', url);
    sessionStorage.setItem('listening_videoId', videoId);
    sessionStorage.setItem('listening_chunks', JSON.stringify(chunks));
    sessionStorage.setItem('listening_segments', JSON.stringify(segments));
    sessionStorage.setItem('listening_selectedChunk', JSON.stringify(selectedChunk));
    router.push(`/exercise?${params.toString()}`);
  }

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-6">Luyện nghe</h1>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !loading && url && handleSubmit()}
          placeholder="Dán link YouTube vào đây..."
          className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-black transition-colors"
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !url}
          className="bg-black text-white px-5 py-2 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-800 transition-colors"
        >
          {loading ? 'Đang tải...' : 'Phân tích'}
        </button>
      </div>

      {error && (
        <p className="text-red-500 text-sm mb-4 bg-red-50 px-4 py-2 rounded-lg">
          {error}
        </p>
      )}

      {videoId && (
        <Reveal y={18} duration={550}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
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
                <div ref={chunksRef} className="flex flex-col gap-3">
                  {chunks.map((chunk, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedChunk(chunk)}
                      className="chunk-item text-left border rounded-xl p-4 hover:border-black hover:bg-white/90 hover:shadow-sm transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-400 group-hover:text-gray-700 transition-colors">
                          Đoạn {i + 1}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatTime(chunk.start)} · {Math.round(chunk.duration)}s
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 group-hover:text-gray-900 line-clamp-2 transition-colors">
                        {chunk.preview}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Đoạn đã chọn */}
            {selectedChunk && (
              <Reveal y={14} duration={500}>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium">
                    Đoạn đã chọn · {Math.round(selectedChunk.duration)}s
                  </p>
                  <button
                    onClick={() => setSelectedChunk(null)}
                    className="text-xs text-gray-400 hover:text-gray-700 transition-colors"
                  >
                    ← Chọn lại
                  </button>
                </div>

                <div className="max-h-[50vh] overflow-y-auto mb-4 rounded-lg">
                  <ClickableTranscript
                    segments={selectedChunk.segments}
                    activeIndex={chunkActiveIndex}
                    onSeek={(t) => playerRef.current?.seekTo(t)}
                  />
                </div>

                <button
                  onClick={handleGoToExercise}
                  className="w-full bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  Bắt đầu luyện nghe đoạn này →
                </button>
              </div>
              </Reveal>
            )}

            {/* Fallback: chưa chia được chunk */}
            {chunks.length === 0 && segments.length > 0 && (
              <div className="max-h-[60vh] overflow-y-auto rounded-lg">
                <ClickableTranscript
                  segments={segments}
                  activeIndex={activeIndex}
                  onSeek={(t) => playerRef.current?.seekTo(t)}
                />
              </div>
            )}
          </div>
        </div>
        </Reveal>
      )}
    </div>
  );
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}