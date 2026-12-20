'use client';
import { useState, useRef, useLayoutEffect } from 'react';
import { animate } from 'animejs';
import { popIn, prefersReducedMotion } from '@/lib/anim';

export default function WordPopup({ word, context, onClose }) {
  const popupRef = useRef(null);
  const backdropRef = useRef(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Gọi Free Dictionary API ngay khi mount
  useState(() => {
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data[0]) {
          const entry = data[0];
          const phonetic = entry.phonetic || entry.phonetics?.find(p => p.text)?.text || '';
          const meaning = entry.meanings?.[0]?.definitions?.[0]?.definition || 'Không tìm thấy nghĩa';
          const partOfSpeech = entry.meanings?.[0]?.partOfSpeech || '';
          setData({ phonetic, meaning, partOfSpeech });
        } else {
          setData({ phonetic: '', meaning: 'Không tìm thấy từ này', partOfSpeech: '' });
        }
        setLoading(false);
      })
      .catch(() => {
        setData({ phonetic: '', meaning: 'Không tìm thấy từ này', partOfSpeech: '' });
        setLoading(false);
      });
  }, [word]);

  useLayoutEffect(() => {
    popIn(popupRef.current, { fromY: 30, scale: 0.9 });
    if (backdropRef.current && !prefersReducedMotion()) {
      animate(backdropRef.current, { opacity: [0, 1], duration: 250 });
    }
  }, []);

  async function handleSave() {
    if (!data || saving) return;
    setSaving(true);

    await fetch('/api/vocabulary/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        word,
        meaning: data.meaning,
        phonetic: data.phonetic,
        context,
      }),
    });

    setSaved(true);
    setSaving(false);
    setTimeout(onClose, 800);
  }

  return (
    <>
      {/* Backdrop */}
      <div
        ref={backdropRef}
        className="fixed inset-0 z-40"
        onClick={onClose}
      />

      {/* Popup */}
      <div ref={popupRef} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-80 bg-white border border-gray-200 rounded-2xl shadow-lg p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="font-semibold text-gray-900">{word}</p>
            {data?.phonetic && (
              <p className="text-xs text-gray-400 mt-0.5">{data.phonetic}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-gray-500 text-lg leading-none"
          >
            ×
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400 py-2">Đang tìm nghĩa...</p>
        ) : (
          <>
            {data?.partOfSpeech && (
              <p className="text-xs text-gray-400 italic mb-1">{data.partOfSpeech}</p>
            )}
            <p className="text-sm text-gray-700 mb-3 leading-relaxed">{data?.meaning}</p>

            {context && (
              <p className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2 mb-3 italic">
                &ldquo;{context}&rdquo;
              </p>
            )}

            <button
              onClick={handleSave}
              disabled={saved || saving}
              className={`w-full py-2 rounded-xl text-sm font-medium transition-colors ${
                saved
                  ? 'bg-green-50 text-green-600 border border-green-200'
                  : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {saved ? '✓ Đã lưu' : saving ? 'Đang lưu...' : 'Lưu từ này'}
            </button>
          </>
        )}
      </div>
    </>
  );
}