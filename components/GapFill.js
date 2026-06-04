'use client';
import { useState } from 'react';

export default function GapFill({ exercise, lessonId, onComplete }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);

  const blanks = exercise.sentences
    .map((s, i) => ({ ...s, sentenceIdx: i }))
    .filter(s => s.answer !== null);

  const blankIndexMap = {};
  blanks.forEach((b, i) => { blankIndexMap[b.sentenceIdx] = i; });

  function handleChange(blankIdx, value) {
    setAnswers(prev => ({ ...prev, [blankIdx]: value }));
  }

  function handleSubmit() {
    let correct = 0;
    blanks.forEach((blank, i) => {
      const userAns = (answers[i] || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const correctAns = blank.answer.trim().toLowerCase().replace(/\s+/g, ' ');
      if (userAns === correctAns) correct++;
    });

    setScore(correct);
    setSubmitted(true);
    onComplete?.({ score: correct, total: blanks.length });

    if (lessonId) {
      fetch('/api/session/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, score: correct, total: blanks.length }),
      });
    }
  }

  function getStatus(blankIdx) {
    if (!submitted) return 'idle';
    const userAns = (answers[blankIdx] || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const correctAns = blanks[blankIdx].answer.trim().toLowerCase().replace(/\s+/g, ' ');
    return userAns === correctAns ? 'correct' : 'wrong';
  }

  return (
    <div>
      <div className="flex flex-col gap-3 mb-8">
        {exercise.sentences.map((sentence, i) => {
          if (sentence.answer === null) {
            return (
              <p key={i} className="text-sm text-gray-600 leading-relaxed">
                {sentence.before}
              </p>
            );
          }

          const blankIdx = blankIndexMap[i];
          const status = getStatus(blankIdx);

          return (
            <p key={i} className="text-sm text-gray-800 leading-relaxed">
              {sentence.before}{' '}
              <span className="inline-flex flex-col items-start">
                <input
                  type="text"
                  disabled={submitted}
                  value={answers[blankIdx] || ''}
                  onChange={e => handleChange(blankIdx, e.target.value)}
                  style={{ width: `${Math.max(sentence.answer.length * 10, 60)}px` }}
                  className={`border-b-2 outline-none text-sm px-1 bg-transparent transition-colors ${
                    status === 'correct'
                      ? 'border-green-500 text-green-700'
                      : status === 'wrong'
                      ? 'border-red-400 text-red-600'
                      : 'border-gray-300 focus:border-black'
                  }`}
                />
                {status === 'wrong' && (
                  <span className="text-xs text-green-600 mt-0.5">
                    → {sentence.answer}
                  </span>
                )}
              </span>
              {' '}{sentence.after}
            </p>
          );
        })}
      </div>

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < blanks.length}
          className="w-full bg-black text-white py-3 rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-gray-800 transition-colors"
        >
          Kiểm tra ({Object.keys(answers).length}/{blanks.length} đã điền)
        </button>
      ) : (
        <div className="border rounded-xl p-5 text-center">
          <p className="text-3xl font-semibold mb-1">{score}/{blanks.length}</p>
          <p className="text-sm text-gray-400 mb-4">
            {score === blanks.length ? 'Hoàn hảo! 🎯'
              : score >= blanks.length * 0.7 ? 'Tốt lắm!'
              : 'Cần ôn thêm nhé'}
          </p>
          <button
            onClick={() => window.history.back()}
            className="text-sm text-gray-500 hover:text-gray-800 underline"
          >
            ← Chọn đoạn khác
          </button>
        </div>
      )}
    </div>
  );
}