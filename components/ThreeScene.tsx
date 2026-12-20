'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { useRef, type ReactNode } from 'react';
import * as THREE from 'three';

const COLORS = {
  blue: '#477d9a',
  blueDark: '#315f78',
  cream: '#fbf8ee',
  sage: '#8a9a7b',
  muted: '#9fb3ba',
};

function Rig({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.22;
    const { x, y } = state.pointer;
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      y * 0.22,
      2.5,
      delta
    );
    group.current.rotation.z = THREE.MathUtils.damp(
      group.current.rotation.z,
      x * 0.08,
      2.5,
      delta
    );
  });

  return <group ref={group}>{children}</group>;
}

function SceneContent() {
  return (
    <Rig>
      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={1.2}>
        <mesh position={[-1.15, 0.5, 0]}>
          <icosahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial color={COLORS.blue} roughness={0.35} metalness={0.25} flatShading />
        </mesh>
      </Float>

      <Float speed={1.1} rotationIntensity={0.6} floatIntensity={1.6}>
        <mesh position={[0.9, -0.45, 0.3]} rotation={[0.6, 0.4, 0]}>
          <torusKnotGeometry args={[0.42, 0.13, 128, 16]} />
          <meshStandardMaterial color={COLORS.cream} roughness={0.5} metalness={0.1} />
        </mesh>
      </Float>

      <Float speed={1.6} rotationIntensity={0.5} floatIntensity={1}>
        <mesh position={[0.1, 0.95, -0.4]}>
          <octahedronGeometry args={[0.4, 0]} />
          <meshStandardMaterial color={COLORS.sage} roughness={0.4} metalness={0.2} flatShading wireframe />
        </mesh>
      </Float>

      <Float speed={0.9} rotationIntensity={0.8} floatIntensity={1.4}>
        <mesh position={[-0.75, -0.85, 0.5]} rotation={[0.4, 0.2, 0.5]}>
          <torusGeometry args={[0.42, 0.1, 16, 48]} />
          <meshStandardMaterial color={COLORS.muted} roughness={0.45} metalness={0.3} />
        </mesh>
      </Float>

      <Float speed={1.3} rotationIntensity={0.3} floatIntensity={1.8}>
        <mesh position={[1.45, 0.75, -0.2]}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshStandardMaterial color={COLORS.blueDark} roughness={0.3} metalness={0.4} />
        </mesh>
      </Float>
    </Rig>
  );
}

export default function ThreeScene() {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5.2], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 6]} intensity={1.4} />
      <directionalLight position={[-5, -3, -4]} intensity={0.35} color={COLORS.cream} />
      <SceneContent />
    </Canvas>
  );
}
