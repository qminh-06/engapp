'use client';
import dynamic from 'next/dynamic';

const ThreeScene = dynamic(() => import('./ThreeScene'), {
  ssr: false,
  loading: () => null,
});

/** Hero 3D scene — chỉ render phía client, nền trong suốt. */
export default function HeroScene() {
  return (
    <div className="hero-scene" aria-hidden="true">
      <ThreeScene />
    </div>
  );
}
