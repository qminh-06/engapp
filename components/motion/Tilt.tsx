'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { attachTilt } from '@/lib/anim';

interface TiltProps {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}

/**
 * Wrapper tạo hiệu ứng tilt 3D theo con trỏ chuột.
 * Cần parent có `perspective` (đã set sẵn trong attachTilt).
 */
export default function Tilt({ children, className, maxDeg = 7 }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return attachTilt(el, { maxDeg });
  }, [maxDeg]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
