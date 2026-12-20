import { animate, stagger, easings } from 'animejs';

export const EASE_OUT = easings.eases.outExpo;
export const EASE_BACK = easings.eases.outBack();

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

interface RevealOptions {
  selector?: string;
  delay?: number;
  y?: number;
  duration?: number;
  staggerDelay?: number;
}

/**
 * Animate phần tử con (hoặc theo selector) fade + trượt lên, stagger lần lượt.
 * Gọi trong useLayoutEffect để chạy trước paint.
 */
export function revealIn(
  root: HTMLElement | null,
  { selector, delay = 0, y = 22, duration = 650, staggerDelay = 65 }: RevealOptions = {}
) {
  if (!root || prefersReducedMotion()) return;
  const targets = selector
    ? Array.from(root.querySelectorAll<HTMLElement>(selector))
    : Array.from(root.children) as HTMLElement[];
  if (!targets.length) return;

  animate(targets, {
    opacity: [0, 1],
    translateY: [y, 0],
    duration,
    delay: stagger(staggerDelay, { start: delay }),
    ease: EASE_OUT,
  });
}

/** Đếm số từ 0 → `to`, ghi vào textContent của el. */
export function countUp(
  el: HTMLElement | null,
  to: number,
  { duration = 1200, decimals = 0, suffix = '' }: { duration?: number; decimals?: number; suffix?: string } = {}
) {
  if (!el) return;
  if (prefersReducedMotion()) {
    el.textContent = to.toFixed(decimals) + suffix;
    return;
  }
  const proxy = { v: 0 };
  animate(proxy, {
    v: to,
    duration,
    ease: EASE_OUT,
    onUpdate: () => {
      el.textContent = proxy.v.toFixed(decimals) + suffix;
    },
  });
}

/**
 * Hiệu ứng tilt 3D: phần tử nghiêng theo con trỏ chuột.
 * Trả về hàm cleanup để gỡ listener.
 */
export function attachTilt(
  el: HTMLElement,
  { maxDeg = 7, perspective = 900 }: { maxDeg?: number; perspective?: number } = {}
) {
  if (prefersReducedMotion()) return () => {};

  el.style.transformStyle = 'preserve-3d';
  el.style.perspective = `${perspective}px`;

  const onMove = (e: MouseEvent) => {
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    animate(el, {
      rotateY: px * maxDeg * 2,
      rotateX: -py * maxDeg * 2,
      duration: 350,
      ease: easings.eases.outQuad,
    });
  };

  const onLeave = () => {
    animate(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 700,
      ease: EASE_BACK,
    });
  };

  el.addEventListener('mousemove', onMove);
  el.addEventListener('mouseleave', onLeave);
  return () => {
    el.removeEventListener('mousemove', onMove);
    el.removeEventListener('mouseleave', onLeave);
  };
}

/** Pop-in cho popup/modal: scale + trượt từ dưới lên. */
export function popIn(el: HTMLElement | null, { fromY = 24, scale = 0.92 }: { fromY?: number; scale?: number } = {}) {
  if (!el || prefersReducedMotion()) return;
  animate(el, {
    opacity: [0, 1],
    translateY: [fromY, 0],
    scale: [scale, 1],
    duration: 450,
    ease: EASE_BACK,
  });
}

/** Shake ngang — dùng cho input trả lời sai. */
export function shake(el: HTMLElement) {
  if (prefersReducedMotion()) return;
  animate(el, {
    translateX: [0, -7, 7, -5, 5, -2, 0],
    duration: 450,
    ease: easings.eases.outQuad,
  });
}
