'use client';
import { useState } from 'react';
import WordPopup from './WordPopup';

export default function ClickableTranscript({ segments, activeIndex, onSeek }) {
  const [popup, setPopup] = useState(null); // { word, context }

  function handleWordClick(word, sentence) {
    // Bỏ dấu câu trước khi tra từ điển
    const clean = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
    if (!clean || clean.length < 2) return;
    setPopup({ word: clean, context: sentence });
  }

  return (
    <div className="flex flex-col gap-1">
      {segments.map((seg, i) => (
        <div
          key={i}
          className={`flex gap-3 text-sm px-3 py-1.5 rounded-lg transition-colors ${
            activeIndex === i
              ? 'bg-green-50 text-green-900 font-medium'
              : 'hover:bg-gray-50'
          }`}
        >
          <span className="text-gray-400 w-12 shrink-0 cursor-pointer" onClick={() => onSeek(seg.start)}>
            {formatTime(seg.start)}
          </span>
          <p className="leading-relaxed">
            {seg.text.split(' ').map((word, wi) => (
              <span
                key={wi}
                onClick={() => handleWordClick(word, seg.text)}
                className="cursor-pointer hover:text-blue-600 hover:underline decoration-dotted"
              >
                {word}{' '}
              </span>
            ))}
          </p>
        </div>
      ))}

      {popup && (
        <WordPopup
          word={popup.word}
          context={popup.context}
          onClose={() => setPopup(null)}
        />
      )}
    </div>
  );
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}