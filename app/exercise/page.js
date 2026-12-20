'use client';
import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import YouTube from 'react-youtube';
import GapFill from '@/components/GapFill';

function ExerciseContent() {
  const params = useSearchParams();
  const router = useRouter();

  const videoId = params.get('videoId');
  const start = parseFloat(params.get('start'));
  const duration = parseFloat(params.get('duration'));

  const [segments, setSegments] = useState([]);
  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lessonId, setLessonId] = useState(null);

  async function generateExercise(segs) {
    setLoading(true);

    const genRes = await fetch('/api/exercise/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ segments: segs }),
    });

    const genData = await genRes.json();
    if (!genRes.ok) { setError(genData.error); setLoading(false); return; }

    setExercise(genData.exercise);

    // Lưu lesson — lần này khai báo đúng biến saveRes
    const saveRes = await fetch('/api/lesson/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoId, start, duration, segments: segs, exercise: genData.exercise }),
    });
    const saveData = await saveRes.json();
    if (saveRes.ok) setLessonId(saveData.lessonId);

    setLoading(false);
  }

  useEffect(() => {
    queueMicrotask(async () => {
      const stored = localStorage.getItem('chunk_segments');
      if (!stored) { setError('Không tìm thấy transcript'); setLoading(false); return; }
      const segs = JSON.parse(stored);
      setSegments(segs);
      await generateExercise(segs);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8">
      <button
        onClick={() => router.back()}
        className="text-sm text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1"
      >
        ← Quay lại
      </button>

      <div className="sticky top-0 bg-white pb-4 mb-6 z-10">
        <YouTube
          videoId={videoId}
          opts={{
            width: '100%',
            height: '200',
            playerVars: { start: Math.floor(start), autoplay: 0, playsinline: 1 },
          }}
        />
      </div>

      {loading && (
        <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-black rounded-full animate-spin" />
          <p className="text-sm">Đang tạo bài tập...</p>
        </div>
      )}

      {error && <p className="text-red-500 text-sm text-center py-8">{error}</p>}

      {/* lessonId truyền đúng xuống GapFill */}
      {exercise && !loading && (
        <GapFill
          exercise={exercise}
          lessonId={lessonId}
          onComplete={() => {}}
        />
      )}
    </div>
  );
}

export default function ExercisePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-24 text-gray-400 text-sm">
        Đang tải...
      </div>
    }>
      <ExerciseContent />
    </Suspense>
  );
}