'use client';
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { revealIn } from '@/lib/anim';

interface RevealProps {
  children: ReactNode;
  className?: string;
  selector?: string;
  delay?: number;
  y?: number;
  duration?: number;
  staggerDelay?: number;
  style?: CSSProperties;
}

/**
 * Wrapper animate các phần tử con (hoặc `selector` bên trong) lần lượt
 * fade + trượt lên khi mount.
 */
export default function Reveal({
  children,
  className,
  selector,
  delay = 0,
  y = 22,
  duration = 650,
  staggerDelay = 65,
  style,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    revealIn(ref.current, { selector, delay, y, duration, staggerDelay });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
