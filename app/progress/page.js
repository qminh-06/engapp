'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, stagger, easings } from 'animejs';
import Reveal from '@/components/motion/Reveal';
import CountUp from '@/components/motion/CountUp';
import { prefersReducedMotion } from '@/lib/anim';

export default function ProgressPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const chartRef = useRef(null);

  useEffect(() => {
    fetch('/api/progress')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); });
  }, []);

  useEffect(() => {
    if (!data || !chartRef.current || prefersReducedMotion()) return;
    animate(chartRef.current, {
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 600,
      ease: easings.eases.outExpo,
    });
    animate(chartRef.current.querySelectorAll('.chart-bar'), {
      scaleY: [0, 1],
      duration: 750,
      delay: stagger(70),
      ease: easings.eases.outExpo,
    });
  }, [data]);

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-6 h-6 border-2 border-gray-200 border-t-black rounded-full animate-spin" />
    </div>
  );

  const maxBar = Math.max(...data.chartData.map(d => d.listening + d.speaking), 1);

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-8">Tiến độ học</h1>

      {/* Streak + Stats */}
      <Reveal className="grid grid-cols-2 gap-4 mb-8" staggerDelay={90}>

        {/* Streak */}
        <div className="col-span-2 border rounded-2xl p-6 flex items-center gap-5">
          <div className="text-5xl">🔥</div>
          <div>
            <p className="text-4xl font-semibold"><CountUp value={data.streak} /> <span className="text-lg font-normal text-gray-400">ngày</span></p>
            <p className="text-sm text-gray-400 mt-0.5">
              {data.streak === 0
                ? 'Học hôm nay để bắt đầu streak!'
                : data.streak === 1
                ? 'Streak bắt đầu — giữ vững nhé!'
                : `Tuyệt vời! Học ${data.streak} ngày liên tiếp`}
            </p>
          </div>
        </div>

        {/* Avg listening score */}
        <div className="border rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-1">Điểm Gap Fill TB</p>
          <p className="text-3xl font-semibold">
            {data.avgScore !== null ? <CountUp value={data.avgScore} suffix="%" /> : '—'}
          </p>
          <p className="text-xs text-gray-400 mt-1">{data.totalListening} bài đã làm</p>
        </div>

        {/* Avg speaking score */}
        <div className="border rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-1">Điểm lưu loát TB</p>
          <p className="text-3xl font-semibold">
            {data.avgFluency !== null ? <CountUp value={data.avgFluency} suffix="/10" /> : '—'}
          </p>
          <p className="text-xs text-gray-400 mt-1">{data.totalSpeaking} buổi nói</p>
        </div>

        {/* Vocab count */}
        <div className="col-span-2 border rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 mb-1">Từ vựng đã lưu</p>
            <p className="text-3xl font-semibold"><CountUp value={data.vocabCount} /></p>
          </div>
          <Link
            href="/vocabulary"
            className="text-sm text-gray-400 hover:text-black border rounded-lg px-4 py-2 transition-colors"
          >
            Xem tất cả →
          </Link>
        </div>
      </Reveal>

      {/* Biểu đồ 7 ngày */}
      <div ref={chartRef} className="border rounded-2xl p-6">
        <p className="text-sm font-medium mb-6">Hoạt động 7 ngày qua</p>

        <div className="flex items-end justify-between gap-2 h-32 mb-3">
          {data.chartData.map((day, i) => {
            const total = day.listening + day.speaking;
            const heightPct = total === 0 ? 0 : Math.max((total / maxBar) * 100, 8);
            const isToday = i === 6;

            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                {total > 0 && (
                  <span className="text-xs text-gray-400">{total}</span>
                )}
                <div className="w-full flex flex-col rounded-lg overflow-hidden" style={{ height: '100px' }}>
                  {/* Phần trống phía trên */}
                  <div style={{ flex: 1 }} />
                  {/* Bar */}
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`chart-bar w-full rounded-lg ${
                      total === 0
                        ? 'bg-gray-100'
                        : isToday
                        ? 'bg-black'
                        : 'bg-gray-300'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Labels */}
        <div className="flex justify-between gap-2">
          {data.chartData.map((day, i) => (
            <div key={day.date} className="flex-1 text-center">
              <p className={`text-xs ${i === 6 ? 'font-medium text-black' : 'text-gray-400'}`}>
                {i === 6 ? 'Hôm nay' : day.label}
              </p>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex gap-4 mt-4 pt-4 border-t">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm bg-black" />
            <span className="text-xs text-gray-400">Hôm nay</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm bg-gray-300" />
            <span className="text-xs text-gray-400">Ngày khác</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm bg-gray-100" />
            <span className="text-xs text-gray-400">Chưa học</span>
          </div>
        </div>
      </div>

      {/* CTA nếu chưa có data */}
      {data.totalListening === 0 && data.totalSpeaking === 0 && (
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400 mb-3">Chưa có dữ liệu — bắt đầu học để xem tiến độ</p>
          <div className="flex gap-3 justify-center">
            <Link href="/listening" className="text-sm bg-black text-white px-5 py-2.5 rounded-xl hover:bg-gray-800 transition-colors">
              Luyện nghe →
            </Link>
            <Link href="/speaking" className="text-sm border px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              Luyện nói →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}