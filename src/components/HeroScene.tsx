import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const STRANDS = 7;
const TUBULAR = 420;
const RADIAL = 6;
const IDLE_MS = 5000;

function lemniscate(t: number, a: number, k: number, out: THREE.Vector3) {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const d = 1 + s * s;
  return out.set((a * c) / d, ((a * s * c) / d) * k, 0);
}

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const HOT = new THREE.Color('#f2f9ff');
const SKY = new THREE.Color('#5fb6ff');
const BLUE = new THREE.Color('#1f7fff');
const DEEP = new THREE.Color('#145fd6');

type Strand = { geo: THREE.TubeGeometry; base: Float32Array; phase: number };

function buildStrands(a: number): { strands: Strand[]; glow: THREE.TubeGeometry[] } {
  const rnd = rng(5);
  const v = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const tmp = new THREE.Color();
  const unit = a / 2.3; // keeps strand thickness proportional to the size
  const depth = a * 0.34; // the loop is a real 3D curve: strands pass over/under at the crossing
  const shift = a * 0.06;

  const flat = (t: number, sa: number, k: number, out: THREE.Vector3) => {
    lemniscate(t, sa, k, out);
    const side = 1 + 0.17 * Math.tanh(out.x / (0.25 * sa));
    return out.set(out.x * side + shift, out.y * side, Math.sin(t) * depth * side);
  };

  const curveFor = (sa: number, k: number, rot: number, ox: number, oy: number, fan: number) => {
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j < 260; j++) {
      const t = (j / 260) * Math.PI * 2;
      flat(t + 0.002, sa, k, v2);
      const tx = v2.x;
      const ty = v2.y;
      flat(t - 0.002, sa, k, v2);
      const nx = -(ty - v2.y);
      const ny = tx - v2.x;
      const nl = Math.hypot(nx, ny) || 1;
      flat(t, sa, k, v);
      
      const hot = Math.exp(-(((v.x - shift) / (a * 0.3)) ** 2));
      const off = fan * (1 + 1.8 * hot);
      const x = v.x + (nx / nl) * off;
      const y = v.y + (ny / nl) * off;
      pts.push(new THREE.Vector3(x * cr - y * sr + ox, x * sr + y * cr + oy, v.z));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  };

  const strands: Strand[] = Array.from({ length: STRANDS }, (_, i) => {
    const sa = a * (0.98 + rnd() * 0.04);
    const k = 1.18 + rnd() * 0.06;
    const rot = 0.22 + (rnd() - 0.5) * 0.02;
    const ox = (rnd() - 0.5) * a * 0.01;
    const oy = (rnd() - 0.5) * a * 0.015;
    const fan = (i - (STRANDS - 1) / 2) * a * 0.008;
    const curve = curveFor(sa, k, rot, ox, oy, fan);
    const geo = new THREE.TubeGeometry(curve, TUBULAR, unit * (0.012 + rnd() * 0.012), RADIAL, true);
   
    const base = new Float32Array(geo.attributes.position.count * 3);
    const zMax = depth * 1.17;
    for (let r = 0; r <= TUBULAR; r++) {
      const p = curve.getPointAt(r / TUBULAR);
      const e = Math.min(1, Math.abs(p.x - shift) / (a * 1.1));
      const hot = Math.exp(-(((p.x - shift) / (a * 0.22)) ** 2));
      const near = (p.z + zMax) / (2 * zMax);
      tmp.copy(SKY).lerp(BLUE, Math.min(1, e * 1.3));
      if (e > 0.7) tmp.lerp(DEEP, (e - 0.7) * 1.5);
      tmp.lerp(HOT, hot * (i % 2 ? 0.9 : 0.65) * (0.5 + 0.5 * near));
      tmp.multiplyScalar(0.5 + 0.6 * near);
      tmp.r = Math.min(1, tmp.r);
      tmp.g = Math.min(1, tmp.g);
      tmp.b = Math.min(1, tmp.b);
      for (let q = 0; q <= RADIAL; q++) tmp.toArray(base, (r * (RADIAL + 1) + q) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(base.slice(), 3));
    return { geo, base, phase: rnd() };
  });

  const main = curveFor(a, 1.21, 0.22, 0, 0, 0);
  const glow = [
    new THREE.TubeGeometry(main, TUBULAR, unit * 0.06, RADIAL, true),
    new THREE.TubeGeometry(main, TUBULAR, unit * 0.14, RADIAL, true),
  ];
  return { strands, glow };
}

const CENTER_Y = 0.5;

const POSE_X = 0.32;
const POSE_Y = -0.3;

function LightInfinity({ targetId, interactive }: { targetId: string; interactive: boolean }) {
  const { viewport, invalidate } = useThree();
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  // one material shared by all strands, so a single opacity change updates them all
  const coreMat = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.28, depthWrite: false }), []);
  const glowMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const pointer = useRef(new THREE.Vector2(999, 999));
  const inside = useRef(false);
  const lastMove = useRef(0);
  const strength = useRef(0);
  const time = useRef(0);

  const anchor = { x: 0, y: (0.5 - CENTER_Y) * viewport.height };
  const a = Math.min(viewport.width * 0.2, viewport.height * 0.3) * 0.9;
  const { strands, glow } = useMemo(() => buildStrands(a), [a]);
  useEffect(() => () => {
    strands.forEach((s) => s.geo.dispose());
    glow.forEach((g) => g.dispose());
  }, [strands, glow]);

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
      inside.current = Math.abs(dx) < a * 1.25 && Math.abs(dy) < a * 0.85;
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
  }, [targetId, interactive, viewport.width, viewport.height, anchor.x, anchor.y, a, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const ease = (r: number) => 1 - Math.pow(1 - r, dt * 60);
    const active = inside.current && performance.now() - lastMove.current < IDLE_MS;
    strength.current += ((active ? 1 : 0) - strength.current) * ease(0.07);
    if (strength.current < 0.001) strength.current = 0;
    const s = strength.current;
    time.current += dt * s; // time only advances while animating

    // light pulses running along each strand
    strands.forEach((st) => {
      const col = st.geo.attributes.color.array as Float32Array;
      const p1 = (time.current * 0.22 + st.phase) % 1;
      const p2 = (p1 + 0.5) % 1;
      for (let r = 0; r <= TUBULAR; r++) {
        const u = r / TUBULAR;
        let d1 = Math.abs(u - p1);
        d1 = Math.min(d1, 1 - d1);
        let d2 = Math.abs(u - p2);
        d2 = Math.min(d2, 1 - d2);
        const pulse = (Math.exp(-((d1 / 0.04) ** 2)) + Math.exp(-((d2 / 0.04) ** 2))) * s;
        for (let q = 0; q <= RADIAL; q++) {
          const o = (r * (RADIAL + 1) + q) * 3;
          col[o] = st.base[o] + (HOT.r - st.base[o]) * pulse;
          col[o + 1] = st.base[o + 1] + (HOT.g - st.base[o + 1]) * pulse;
          col[o + 2] = st.base[o + 2] + (HOT.b - st.base[o + 2]) * pulse;
        }
      }
      st.geo.attributes.color.needsUpdate = true;
    });

    coreMat.opacity = 0.28 + 0.3 * s; // dimmed at rest, brighter while animating
    glowMats.current.forEach((m, i) => {
      if (m) m.opacity = (i === 0 ? 0.07 : 0.03) * (1 + s);
    });

    if (inner.current) {
      // gentle breathing drift
      const t = time.current * 1.3;
      inner.current.rotation.z = Math.sin(t) * 0.04 * s;
      inner.current.rotation.y = Math.sin(t * 0.5) * 0.45 * s; // turns to show its depth
      inner.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.025 * s);
    }
    if (group.current) {
      const tx = (-(pointer.current.y - anchor.y) / viewport.height) * 0.45 * s;
      const ty = ((pointer.current.x - anchor.x) / viewport.width) * 0.45 * s;
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, POSE_X + tx, ease(0.08));
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, POSE_Y + ty, ease(0.08));
    }

    const settling = Math.abs((group.current?.rotation.x ?? POSE_X) - POSE_X) + Math.abs((group.current?.rotation.y ?? POSE_Y) - POSE_Y) > 0.0005;
    if (active || s > 0 || settling) invalidate();
  });

  return (
    <group ref={group} position={[anchor.x, anchor.y, -1.2]} rotation={[POSE_X, POSE_Y, 0]}>
      <group ref={inner}>
        {glow.map((g, i) => (
          <mesh key={`g${a}-${i}`} geometry={g} frustumCulled={false}>
            <meshBasicMaterial ref={(m) => void (glowMats.current[i] = m)} color="#2a8cff" transparent opacity={i === 0 ? 0.07 : 0.03} depthWrite={false} />
          </mesh>
        ))}
        {strands.map((st, i) => (
          <mesh key={`s${a}-${i}`} geometry={st.geo} material={coreMat} frustumCulled={false} />
        ))}
      </group>
    </group>
  );
}

export default function HeroScene({ targetId = 'hero' }: { targetId?: string }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas dpr={[1, 2]} frameloop="demand" camera={{ position: [0, 0, 10], fov: 50 }} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: 'none' }}>
      <LightInfinity targetId={targetId} interactive={!reduced} />
    </Canvas>
  );
}
