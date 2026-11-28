import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Line2 } from 'three-stdlib';

/**
 * A light-painted infinity (∞): several thin amber/orange strands, like a long-exposure
 * light trail, drawn behind the portrait (#hero-photo) which sits at the crossing.
 *
 * It is completely still at rest. The animation only runs while the pointer is over the ∞
 * (its bounding area). It eases out and stops when the pointer leaves, and also when the
 * pointer has not moved for 5 seconds, even if it is still over the ∞.
 * The canvas uses frameloop="demand", so nothing renders while it is idle.
 */
const STRANDS = 7;
const SEGMENTS = 360;
const IDLE_MS = 5000;

type Anchor = { x: number; y: number; r: number }; // world units

// Lemniscate of Bernoulli, crossing at the origin, total width 2a.
function lemniscate(t: number, a: number, k: number, out: THREE.Vector3) {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const d = 1 + s * s;
  return out.set((a * c) / d, ((a * s * c) / d) * k, 0);
}

// Small deterministic random generator so every strand looks the same on each load.
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const YELLOW = new THREE.Color('#ffd84a');
const ORANGE = new THREE.Color('#ff9a12');
const RED = new THREE.Color('#ff5a1a');

type Strand = {
  points: THREE.Vector3[];
  colors: [number, number, number][];
  width: number;
  phase: number;
  length: number;
};

function useStrands(a: number) {
  return useMemo<Strand[]>(() => {
    const rnd = rng(7);
    const v = new THREE.Vector3();
    const tmp = new THREE.Color();
    return Array.from({ length: STRANDS }, (_, i) => {
      // Each strand is a slightly different loop, as with a hand-drawn light trail.
      const sa = a * (0.9 + rnd() * 0.16);
      const k = 1.1 + rnd() * 0.25;
      const rot = (rnd() - 0.5) * 0.12;
      const ox = (rnd() - 0.5) * a * 0.04;
      const oy = (rnd() - 0.5) * a * 0.05;
      const wob = rnd() * Math.PI * 2;
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const points: THREE.Vector3[] = [];
      const colors: [number, number, number][] = [];
      let length = 0;
      for (let j = 0; j <= SEGMENTS; j++) {
        const t = (j / SEGMENTS) * Math.PI * 2;
        lemniscate(t, sa, k, v);
        // gentle wobble so the strands do not sit exactly on top of each other
        const w = 1 + Math.sin(t * 2 + wob) * 0.025;
        const x = v.x * w;
        const y = v.y * w;
        const p = new THREE.Vector3(x * cr - y * sr + ox, x * sr + y * cr + oy, (i - STRANDS / 2) * 0.02);
        if (points.length) length += p.distanceTo(points[points.length - 1]);
        points.push(p);
        // bright yellow at the crossing, orange around the loops, red-orange on the outer edge
        const e = Math.min(1, Math.abs(x) / sa);
        tmp.copy(YELLOW).lerp(ORANGE, Math.min(1, e * 1.4));
        if (e > 0.75) tmp.lerp(RED, (e - 0.75) * (i % 3 === 0 ? 1.6 : 0.6));
        colors.push([tmp.r, tmp.g, tmp.b]);
      }
      return { points, colors, width: 1.8 + rnd() * 1.6, phase: rnd(), length };
    });
  }, [a]);
}

function LightInfinity({ targetId, anchorId, interactive }: { targetId: string; anchorId: string; interactive: boolean }) {
  const { viewport, invalidate, size } = useThree();
  const group = useRef<THREE.Group>(null);
  const strandRefs = useRef<(THREE.Group | null)[]>([]);
  const coreRefs = useRef<(Line2 | null)[]>([]);
  const glowRefs = useRef<(Line2 | null)[]>([]);
  const sparkRefs = useRef<(Line2 | null)[]>([]);
  const pointer = useRef(new THREE.Vector2(999, 999));
  const inside = useRef(false);
  const lastMove = useRef(0);
  const strength = useRef(0);
  const time = useRef(0);
  const [anchor, setAnchor] = useState<Anchor>({ x: viewport.width * 0.22, y: 0, r: 1.2 });

  // Follow the portrait's position/size in the hero.
  useEffect(() => {
    const hero = document.getElementById(targetId);
    const photo = document.getElementById(anchorId);
    if (!hero || !photo) return;
    const measure = () => {
      const h = hero.getBoundingClientRect();
      const p = photo.getBoundingClientRect();
      const cx = p.left + p.width / 2 - h.left;
      const cy = p.top + p.height / 2 - h.top;
      setAnchor({
        x: (cx / h.width - 0.5) * viewport.width,
        y: -(cy / h.height - 0.5) * viewport.height,
        r: (p.width / 2 / h.width) * viewport.width,
      });
      invalidate();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    ro.observe(photo);
    return () => ro.disconnect();
  }, [targetId, anchorId, viewport.width, viewport.height, size.width, size.height, invalidate]);

  // Half-width of the ∞: a lobe each side of the portrait, never off-screen.
  const room = Math.min(viewport.width / 2 - anchor.x, viewport.width / 2 + anchor.x) * 0.86;
  const a = Math.max(anchor.r * 1.6, Math.min(anchor.r * 2.5, room));
  const strands = useStrands(a);

  // Pointer: only "inside" while over the ∞'s bounding area.
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el || !interactive) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      pointer.current.set((nx * viewport.width) / 2, (ny * viewport.height) / 2);
      const dx = pointer.current.x - anchor.x;
      const dy = pointer.current.y - anchor.y;
      const was = inside.current;
      inside.current = Math.abs(dx) < a * 1.05 && Math.abs(dy) < Math.max(a * 0.62, anchor.r * 1.35);
      if (inside.current) lastMove.current = performance.now();
      if (inside.current || was) invalidate();
    };
    const leave = () => {
      inside.current = false;
      invalidate();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [targetId, interactive, viewport.width, viewport.height, anchor, a, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const ease = (r: number) => 1 - Math.pow(1 - r, dt * 60);
    const active = inside.current && performance.now() - lastMove.current < IDLE_MS;
    strength.current += ((active ? 1 : 0) - strength.current) * ease(0.07);
    if (strength.current < 0.001) strength.current = 0;
    const s = strength.current;
    time.current += dt * s; // time only advances while animating

    strands.forEach((st, i) => {
      const g = strandRefs.current[i];
      if (g) {
        // strands breathe and drift slightly, like a moving light trail
        const t = time.current * 1.4 + st.phase * 6.28;
        g.rotation.z = Math.sin(t) * 0.03 * s;
        g.scale.setScalar(1 + Math.sin(t * 0.8) * 0.02 * s);
      }
      const core = coreRefs.current[i];
      if (core) core.material.opacity = 0.88 + 0.12 * s;
      const glow = glowRefs.current[i];
      if (glow) glow.material.opacity = 0.14 + 0.16 * s;
      const spark = sparkRefs.current[i];
      if (spark) {
        // a bright streak travelling along each strand
        spark.material.dashOffset = -(time.current * 0.35 + st.phase) * st.length;
        spark.material.opacity = s;
      }
    });

    if (group.current) {
      const tx = (-(pointer.current.y - anchor.y) / viewport.height) * 0.45 * s;
      const ty = ((pointer.current.x - anchor.x) / viewport.width) * 0.45 * s;
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, tx, ease(0.08));
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, ty, ease(0.08));
    }

    const settling = Math.abs(group.current?.rotation.x ?? 0) + Math.abs(group.current?.rotation.y ?? 0) > 0.0005;
    if (active || s > 0 || settling) invalidate();
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, 0]}>
      {strands.map((st, i) => (
        <group key={`${a}-${i}`} ref={(el) => void (strandRefs.current[i] = el)}>
          <Line
            ref={(el) => void (glowRefs.current[i] = el as unknown as Line2 | null)}
            points={st.points}
            vertexColors={st.colors}
            lineWidth={st.width * 4.5}
            transparent
            opacity={0.14}
            depthWrite={false}
          />
          <Line
            ref={(el) => void (coreRefs.current[i] = el as unknown as Line2 | null)}
            points={st.points}
            vertexColors={st.colors}
            lineWidth={st.width}
            transparent
            opacity={0.88}
            depthWrite={false}
          />
          <Line
            ref={(el) => void (sparkRefs.current[i] = el as unknown as Line2 | null)}
            points={st.points}
            color="#fff6d8"
            lineWidth={st.width + 1}
            dashed
            dashSize={st.length * 0.07}
            gapSize={st.length * 0.93}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </group>
      ))}
    </group>
  );
}

export default function HeroScene({ targetId = 'hero', anchorId = 'hero-photo' }: { targetId?: string; anchorId?: string }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas dpr={[1, 2]} frameloop="demand" camera={{ position: [0, 0, 10], fov: 50 }} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: 'none' }}>
      <LightInfinity targetId={targetId} anchorId={anchorId} interactive={!reduced} />
    </Canvas>
  );
}
