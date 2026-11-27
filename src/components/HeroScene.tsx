import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * A still field of points. It only animates while the pointer moves over the hero:
 * points near the cursor rise, brighten and link to their neighbours, like a small
 * neural network lighting up, then ease back to rest. With no pointer activity the
 * scene renders nothing (frameloop="demand").
 */
const SPACING = 0.42;
const RADIUS = 2.6;
const MAX_LINKS = 900;

function Field({ targetId, interactive }: { targetId: string; interactive: boolean }) {
  const { viewport, invalidate } = useThree();
  const pointer = useRef(new THREE.Vector2(9999, 9999));
  const strength = useRef(0); // 0 = rest, 1 = pointer active
  const strengthTarget = useRef(0);

  const grid = useMemo(() => {
    const cols = Math.ceil(viewport.width / SPACING) + 2;
    const rows = Math.ceil(viewport.height / SPACING) + 2;
    const n = cols * rows;
    const base = new Float32Array(n * 3);
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const lift = new Float32Array(n);
    const x0 = (-(cols - 1) * SPACING) / 2;
    const y0 = (-(rows - 1) * SPACING) / 2;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        base[i * 3] = pos[i * 3] = x0 + c * SPACING;
        base[i * 3 + 1] = pos[i * 3 + 1] = y0 + r * SPACING;
      }
    return { cols, rows, n, base, pos, col, lift };
  }, [viewport.width, viewport.height]);

  const pointsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(grid.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(grid.col, 3));
    return g;
  }, [grid]);

  const linesGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_LINKS * 6), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_LINKS * 6), 3));
    g.setDrawRange(0, 0);
    return g;
  }, []);

  const rest = useMemo(() => new THREE.Color('#3a3f66'), []);
  const hot = useMemo(() => new THREE.Color('#c7c3fb'), []);
  const warm = useMemo(() => new THREE.Color('#f5b971'), []);
  const tmp = useMemo(() => new THREE.Color(), []);

  // Pointer events come from the hero section (the canvas sits behind the content).
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el || !interactive) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      pointer.current.set((nx * viewport.width) / 2, (ny * viewport.height) / 2);
      strengthTarget.current = 1;
      invalidate();
    };
    const leave = () => {
      strengthTarget.current = 0;
      invalidate();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [targetId, interactive, viewport.width, viewport.height, invalidate]);

  // Initial colours (static frame).
  useEffect(() => {
    for (let i = 0; i < grid.n; i++) rest.toArray(grid.col, i * 3);
    pointsGeo.attributes.color.needsUpdate = true;
    invalidate();
  }, [grid, pointsGeo, rest, invalidate]);

  // Pointer goes still -> fade out after a short pause.
  const lastMove = useRef(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (strengthTarget.current === 1 && performance.now() - lastMove.current > 900) {
        strengthTarget.current = 0;
        invalidate();
      }
    }, 300);
    return () => window.clearInterval(id);
  }, [invalidate]);

  useFrame(() => {
    if (strengthTarget.current === 1) lastMove.current = lastMove.current || performance.now();
    strength.current += (strengthTarget.current - strength.current) * 0.08;
    const s = strength.current;
    const { base, pos, col, lift, n, cols } = grid;
    const px = pointer.current.x;
    const py = pointer.current.y;
    let moving = Math.abs(strengthTarget.current - s) > 0.002;

    for (let i = 0; i < n; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const dx = bx - px;
      const dy = by - py;
      const d = Math.sqrt(dx * dx + dy * dy);
      const f = d < RADIUS ? (1 - d / RADIUS) ** 2 * s : 0;
      const l = lift[i] + (f - lift[i]) * 0.18;
      if (Math.abs(l - lift[i]) > 0.0005) moving = true;
      lift[i] = l;
      // gentle outward push + rise toward the camera
      const push = d > 0.0001 ? (l * 0.35) / d : 0;
      pos[i * 3] = bx + dx * push;
      pos[i * 3 + 1] = by + dy * push;
      pos[i * 3 + 2] = l * 1.4;
      tmp.copy(rest).lerp(i % 11 === 0 ? warm : hot, Math.min(1, l * 1.6));
      tmp.toArray(col, i * 3);
    }
    pointsGeo.attributes.position.needsUpdate = true;
    pointsGeo.attributes.color.needsUpdate = true;

    // Links between neighbouring lit points
    const lp = linesGeo.attributes.position.array as Float32Array;
    const lc = linesGeo.attributes.color.array as Float32Array;
    let k = 0;
    const link = (a: number, b: number) => {
      const w = Math.min(lift[a], lift[b]);
      if (w < 0.08 || k >= MAX_LINKS) return;
      lp.set([pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2], pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]], k * 6);
      tmp.copy(hot).multiplyScalar(Math.min(1, w * 2.6));
      lc.set([tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b], k * 6);
      k++;
    };
    for (let i = 0; i < n; i++) {
      if (lift[i] < 0.08) continue;
      if ((i + 1) % cols !== 0) link(i, i + 1);
      if (i + cols < n) link(i, i + cols);
      if ((i + 1) % cols !== 0 && i + cols + 1 < n && i % 3 === 0) link(i, i + cols + 1);
    }
    linesGeo.setDrawRange(0, k * 2);
    linesGeo.attributes.position.needsUpdate = true;
    linesGeo.attributes.color.needsUpdate = true;

    if (moving) invalidate();
  });

  // Track real pointer activity for the idle fade.
  useEffect(() => {
    const el = document.getElementById(targetId);
    const mark = () => (lastMove.current = performance.now());
    el?.addEventListener('pointermove', mark);
    return () => el?.removeEventListener('pointermove', mark);
  }, [targetId]);

  return (
    <>
      <points geometry={pointsGeo}>
        <pointsMaterial size={0.065} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} />
      </points>
      <lineSegments geometry={linesGeo}>
        <lineBasicMaterial vertexColors transparent opacity={0.9} depthWrite={false} />
      </lineSegments>
    </>
  );
}

export default function HeroScene({ targetId = 'hero' }: { targetId?: string }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop="demand"
      camera={{ position: [0, 0, 10], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: 'none' }}
    >
      <Field targetId={targetId} interactive={!reduced} />
    </Canvas>
  );
}
