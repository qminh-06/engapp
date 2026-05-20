'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function ExerciseContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [segments, setSegments] = useState([]);

  const videoId = params.get('videoId');
  const start = parseFloat(params.get('start'));
  const duration = parseFloat(params.get('duration'));

  useEffect(() => {
    const stored = localStorage.getItem('chunk_segments');
    if (stored) setSegments(JSON.parse(stored));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8">
      <button
        onClick={() => router.back()}
        className="text-sm text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1"
      >
        ← Quay lại
      </button>

      <h1 className="text-2xl font-semibold mb-2">Luyện nghe</h1>

      <p className="text-sm text-gray-400 mb-8">
        {segments.length} câu · {Math.round(duration)} giây
      </p>

      <div className="border rounded-xl p-6 text-center text-gray-400 text-sm">
        Gap Fill sẽ xuất hiện ở đây — ngày 7
      </div>

      <div className="mt-6 flex flex-col gap-2">
        {segments.map((seg, i) => (
          <p
            key={i}
            className="text-sm text-gray-600 py-1 border-b border-gray-100"
          >
            {seg.text}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function ExercisePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ExerciseContent />
    </Suspense>
  );
}