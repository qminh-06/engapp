'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Reveal from '@/components/motion/Reveal';

export default function VocabularyPage() {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/vocabulary/list')
      .then(r => r.json())
      .then(data => {
        setWords(data.words || []);
        setLoading(false);
      });
  }, []);

  function speak(word) {
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = 'en-US';
    speechSynthesis.speak(utter);
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      <button
        onClick={() => router.back()}
        className="text-sm text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1"
      >
        ← Quay lại
      </button>

      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-2xl font-semibold">Từ vựng của tôi</h1>
        {!loading && (
          <span className="text-sm text-gray-400">{words.length} từ</span>
        )}
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-black rounded-full animate-spin" />
        </div>
      )}

      {!loading && words.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-sm">Chưa có từ nào.</p>
          <p className="text-sm mt-1">Click vào từ trong transcript để lưu.</p>
        </div>
      )}

      {!loading && words.length > 0 && (
        <Reveal selector=".vocab-item" staggerDelay={60}>
        <div className="flex flex-col gap-3">
          {words.map(w => (
            <div
              key={w.id}
              className="vocab-item border border-gray-100 rounded-xl p-4 hover:border-gray-200 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">{w.word}</span>
                    {w.phonetic && (
                      <span className="text-xs text-gray-400">{w.phonetic}</span>
                    )}
                    <button
                      onClick={() => speak(w.word)}
                      className="text-gray-300 hover:text-gray-600 transition-colors"
                      aria-label="Phát âm"
                    >
                      ♪
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{w.meaning}</p>
                  {w.context_sentence && (
                    <p className="text-xs text-gray-400 italic bg-gray-50 rounded-lg px-3 py-2">
                      &ldquo;{w.context_sentence}&rdquo;
                    </p>
                  )}
                </div>
                <span className="text-xs text-gray-300 shrink-0 mt-1">
                  {formatDate(w.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
        </Reveal>
      )}
    </div>
  );
}