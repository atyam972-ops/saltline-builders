'use client';

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

const BRASS = '#c9a76b';
const STONE = '#d9cfc2';
const GLASS = '#7d99a8';

type Block = { pos: [number, number, number]; size: [number, number, number]; kind: 'wall' | 'slab' | 'glass' };

/**
 * A small architectural model: stacked slabs and stone walls with a glass band.
 * It turns slowly and follows the pointer, so the house reads as a real object.
 */
function Model({ accent }: { accent: string }) {
  const group = useRef<THREE.Group>(null);
  const hover = useRef(false);
  const still = useReducedMotion();

  const blocks = useMemo<Block[]>(
    () => [
      { pos: [0, -0.62, 0], size: [2.9, 0.12, 2.1], kind: 'slab' },
      { pos: [-1.05, -0.15, 0], size: [0.14, 1.0, 2.1], kind: 'wall' },
      { pos: [1.05, -0.15, 0], size: [0.14, 1.0, 2.1], kind: 'wall' },
      { pos: [0, -0.15, -0.98], size: [2.1, 1.0, 0.12], kind: 'wall' },
      { pos: [0, -0.13, 0.98], size: [2.1, 0.85, 0.06], kind: 'glass' },
      { pos: [0.15, 0.42, 0], size: [2.5, 0.1, 1.75], kind: 'slab' },
      { pos: [0.72, 0.78, -0.35], size: [1.1, 0.62, 1.0], kind: 'wall' },
      { pos: [0.72, 0.76, 0.2], size: [1.05, 0.5, 0.05], kind: 'glass' },
      { pos: [-0.75, 0.62, 0.35], size: [0.06, 0.3, 1.1], kind: 'glass' },
      { pos: [-0.35, 0.46, 0.98], size: [0.9, 0.06, 0.55], kind: 'slab' },
    ],
    [],
  );

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    if (!still) {
      g.rotation.y += delta * (hover.current ? 0.09 : 0.22);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -0.16 + state.pointer.y * 0.1, 0.05);
      g.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.04;
    }
  });

  return (
    <group
      ref={group}
      onPointerOver={() => {
        hover.current = true;
      }}
      onPointerOut={() => {
        hover.current = false;
      }}
    >
      {blocks.map((block, i) => (
        <mesh key={i} position={block.pos} castShadow receiveShadow>
          <boxGeometry args={block.size} />
          {block.kind === 'glass' ? (
            <meshPhysicalMaterial
              color={GLASS}
              metalness={0.1}
              roughness={0.08}
              transmission={0.6}
              thickness={0.4}
              transparent
              opacity={0.62}
            />
          ) : (
            <meshStandardMaterial
              color={block.kind === 'slab' ? STONE : accent}
              metalness={block.kind === 'slab' ? 0.05 : 0.25}
              roughness={block.kind === 'slab' ? 0.85 : 0.5}
            />
          )}
        </mesh>
      ))}

      {/* water line in front of the house */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 1.55]}>
        <planeGeometry args={[6.4, 1.2]} />
        <meshStandardMaterial color="#1c2a31" metalness={0.45} roughness={0.45} />
      </mesh>

      {/* soft light pool */}
      <pointLight position={[2.4, 2.6, 2.4]} intensity={26} color="#fff2d6" distance={9} />
      <pointLight position={[-3.2, 2.8, 2.2]} intensity={7} color={BRASS} distance={8} />
    </group>
  );
}

/** A browser without WebGL must still get the page, not an error screen. */
function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn('3D scene unavailable', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SceneFallback({ image, title }: { image?: string; title?: string }) {
  return (
    <div className="pSceneFallback">
      {image ? <img src={image} alt={title ? `${title} — photo` : ''} /> : null}
      <span className="pSceneHint">3D model unavailable — showing the house photo.</span>
    </div>
  );
}

export default function ProjectScene({
  accent = '#efe8db',
  image,
  title,
}: {
  accent?: string;
  image?: string;
  title?: string;
}) {
  const [state, setState] = useState<'checking' | 'ready' | 'fallback'>('checking');

  useEffect(() => {
    setState(supportsWebGL() ? 'ready' : 'fallback');
  }, []);

  const fallback = <SceneFallback image={image} title={title} />;

  return (
    <div className="pScene" aria-hidden="true">
      {state === 'ready' && (
        <SceneBoundary fallback={fallback}>
          <Canvas
            camera={{ position: [4.6, 2.9, 4.6], fov: 34 }}
            dpr={[1, 1.8]}
            gl={{ antialias: true, alpha: true }}
          >
            <color attach="background" args={['#0e0e10']} />
            <fog attach="fog" args={['#0e0e10', 8, 15]} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[4, 6, 3]} intensity={2.2} color="#fff4e2" />
            <directionalLight position={[-5, 2, -4]} intensity={0.6} color={BRASS} />
            <Model accent={accent} />
          </Canvas>
          <span className="pSceneHint">Drag or move the pointer — the model follows.</span>
        </SceneBoundary>
      )}
      {state === 'fallback' && fallback}
    </div>
  );
}
