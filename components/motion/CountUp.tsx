'use client';
import { useEffect, useRef } from 'react';
import { countUp } from '@/lib/anim';

interface CountUpProps {
  value: number;
  duration?: number;
  suffix?: string;
  className?: string;
}

/** Số đếm từ 0 → value khi component mount. */
export default function CountUp({ value, duration = 1200, suffix = '', className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    countUp(ref.current, value, { duration, suffix });
  }, [value, duration, suffix]);

  return <span ref={ref} className={className}>0</span>;
}
