import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * An infinity (∞) made of particles, centred on the portrait (#hero-photo).
 * It is completely still at rest. While the pointer hovers over the hero, the particles
 * flow around the loop, a bright pulse travels along it and particles near the cursor
 * brighten and spread. When the pointer leaves it eases back and stops rendering
 * (frameloop="demand").
 */
const COUNT = 1400;
const STRANDS = 3;

// Lemniscate of Bernoulli, crossing at the origin, total width 2a.
function lemniscate(t: number, a: number, out: THREE.Vector3) {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const d = 1 + s * s;
  return out.set((a * c) / d, ((a * s * c) / d) * 1.35, 0);
}

function makeDot(soft: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  if (soft) gr.addColorStop(1, 'rgba(255,255,255,0)');
  else {
    gr.addColorStop(0.6, 'rgba(255,255,255,1)');
    gr.addColorStop(0.8, 'rgba(255,255,255,0)');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

type Anchor = { x: number; y: number; r: number }; // world units

function InfinityLoop({ targetId, anchorId, interactive }: { targetId: string; anchorId: string; interactive: boolean }) {
  const { viewport, invalidate, size } = useThree();
  const group = useRef<THREE.Group>(null);
  const pointer = useRef(new THREE.Vector2(999, 999));
  const hovering = useRef(false);
  const strength = useRef(0);
  const flow = useRef(0);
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

  // half-width of the ∞: room for a lobe each side of the photo, never off-screen
  const room = Math.min(viewport.width / 2 - anchor.x, viewport.width / 2 + anchor.x) * 0.94;
  const a = Math.max(anchor.r * 1.6, Math.min(anchor.r * 2.45, room));
  const wide = viewport.width > 9;

  // Each particle: strand, param offset, jitter.
  const seeds = useMemo(() => {
    let s = 11;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: COUNT }, (_, i) => ({
      strand: i % STRANDS,
      u: i / COUNT,
      jx: (rnd() - 0.5) * 2,
      jy: (rnd() - 0.5) * 2,
      tone: rnd(),
    }));
  }, []);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    return g;
  }, []);
  const glowGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    return g;
  }, []);
  const pathGeo = useMemo(() => {
    const pts: number[] = [];
    const v = new THREE.Vector3();
    for (let i = 0; i <= 400; i++) {
      lemniscate((i / 400) * Math.PI * 2, a, v);
      pts.push(v.x, v.y, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    return g;
  }, [a]);

  const pathLine = useMemo(
    () => new THREE.Line(pathGeo, new THREE.LineBasicMaterial({ color: '#71c0fc', transparent: true, opacity: wide ? 0.22 : 0.15, depthWrite: false })),
    [pathGeo, wide],
  );
  const hardDot = useMemo(() => makeDot(false), []);
  const softDot = useMemo(() => makeDot(true), []);
  const C = useMemo(
    () => ({
      deep: new THREE.Color('#046bd2'),
      sky: new THREE.Color('#71c0fc'),
      cyan: new THREE.Color('#0093c8'),
      pulse: new THREE.Color('#f5b971'),
      white: new THREE.Color('#e8f2fb'),
      tmp: new THREE.Color(),
      v: new THREE.Vector3(),
    }),
    [],
  );

  const paint = (k: number) => {
    const s = strength.current;
    const pos = geo.attributes.position.array as Float32Array;
    const col = geo.attributes.color.array as Float32Array;
    const gpos = glowGeo.attributes.position.array as Float32Array;
    const gcol = glowGeo.attributes.color.array as Float32Array;
    const px = pointer.current.x - anchor.x;
    const py = pointer.current.y - anchor.y;
    const reach = a * 0.45;
    const pulseAt = (flow.current * 2.2) % 1;
    const spread = a * 0.035;

    for (let i = 0; i < COUNT; i++) {
      const p = seeds[i];
      const strandShift = (p.strand - 1) * 0.004;
      const u = (p.u + flow.current * (1 + p.strand * 0.15) + strandShift) % 1;
      lemniscate(u * Math.PI * 2, a * (1 + (p.strand - 1) * 0.035), C.v);
      let x = C.v.x + p.jx * spread * 0.6;
      let y = C.v.y + p.jy * spread * 0.6;
      // cursor proximity: push outward + brighten
      const dx = x - px;
      const dy = y - py;
      const d = Math.hypot(dx, dy);
      const near = d < reach ? (1 - d / reach) ** 2 * s : 0;
      if (near > 0) {
        x += (dx / (d || 1)) * near * a * 0.12;
        y += (dy / (d || 1)) * near * a * 0.12;
      }
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = (p.strand - 1) * 0.08;

      // pulse travelling along the loop
      let du = Math.abs(u - pulseAt);
      du = Math.min(du, 1 - du);
      const pulse = du < 0.06 ? (1 - du / 0.06) * s : 0;

      C.tmp.copy(C.deep).lerp(p.tone > 0.5 ? C.sky : C.cyan, 0.35 + p.tone * 0.4);
      C.tmp.lerp(C.white, Math.min(1, near * 1.2));
      C.tmp.lerp(C.pulse, Math.min(1, pulse));
      C.tmp.toArray(col, i * 3);

      const glow = Math.max(near, pulse);
      gpos[i * 3] = x;
      gpos[i * 3 + 1] = y;
      gpos[i * 3 + 2] = glow > 0.1 ? 0 : 100; // hidden unless lit
      (pulse > near ? C.pulse : C.sky).toArray(gcol, i * 3);
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    glowGeo.attributes.position.needsUpdate = true;
    glowGeo.attributes.color.needsUpdate = true;
    void k;
  };

  // Static frame whenever the layout changes.
  useEffect(() => {
    paint(1);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor, a]);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el || !interactive) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      pointer.current.set((nx * viewport.width) / 2, (ny * viewport.height) / 2);
      hovering.current = true;
      invalidate();
    };
    const leave = () => {
      hovering.current = false;
      invalidate();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [targetId, interactive, viewport.width, viewport.height, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const ease = (r: number) => 1 - Math.pow(1 - r, dt * 60);
    strength.current += ((hovering.current ? 1 : 0) - strength.current) * ease(0.08);
    flow.current += dt * 0.06 * strength.current; // only moves while hovering
    paint(1);
    if (group.current) {
      const s = strength.current;
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, ((pointer.current.x - anchor.x) / viewport.width) * 0.5 * s, ease(0.08));
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, (-(pointer.current.y - anchor.y) / viewport.height) * 0.5 * s, ease(0.08));
    }
    if (hovering.current || strength.current > 0.002) invalidate();
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, 0]}>
      <primitive object={pathLine} />
      <points geometry={glowGeo} frustumCulled={false}>
        <pointsMaterial map={softDot} size={0.32} vertexColors transparent opacity={0.5} depthWrite={false} sizeAttenuation />
      </points>
      <points geometry={geo} frustumCulled={false}>
        <pointsMaterial map={hardDot} size={0.06} vertexColors transparent opacity={wide ? 0.95 : 0.7} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  );
}

export default function HeroScene({ targetId = 'hero', anchorId = 'hero-photo' }: { targetId?: string; anchorId?: string }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas dpr={[1, 2]} frameloop="demand" camera={{ position: [0, 0, 10], fov: 50 }} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: 'none' }}>
      <InfinityLoop targetId={targetId} anchorId={anchorId} interactive={!reduced} />
    </Canvas>
  );
}
