import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * A neural network (input → hidden → output layers). It is completely still until the
 * pointer hovers over the hero: nodes near the cursor activate, activation propagates
 * forward through the layers and signal pulses travel along the weighted connections.
 * When the pointer leaves, it fades back to rest and stops rendering (frameloop="demand").
 */
const LAYERS = [4, 7, 9, 7, 3];
const HIT_RADIUS = 2.0;

type Net = {
  nodes: THREE.Vector3[];
  layerOf: number[];
  edges: { a: number; b: number; w: number; phase: number }[];
  inEdges: number[][];
};

function buildNet(width: number, height: number): Net {
  const nodes: THREE.Vector3[] = [];
  const layerOf: number[] = [];
  const idx: number[][] = [];
  const maxCount = Math.max(...LAYERS);
  LAYERS.forEach((count, l) => {
    const x = -width / 2 + (l / (LAYERS.length - 1)) * width;
    const colH = height * (count / maxCount);
    const ids: number[] = [];
    for (let j = 0; j < count; j++) {
      const y = count === 1 ? 0 : colH / 2 - (j / (count - 1)) * colH;
      ids.push(nodes.length);
      nodes.push(new THREE.Vector3(x, y, 0));
      layerOf.push(l);
    }
    idx.push(ids);
  });
  const edges: Net['edges'] = [];
  const inEdges: number[][] = nodes.map(() => []);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let l = 0; l < idx.length - 1; l++)
    for (const a of idx[l])
      for (const b of idx[l + 1]) {
        inEdges[b].push(edges.length);
        edges.push({ a, b, w: 0.35 + rnd() * 0.65, phase: rnd() });
      }
  return { nodes, layerOf, edges, inEdges };
}

function makeDot(soft: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (soft) {
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.7, 'rgba(255,255,255,1)');
    gr.addColorStop(0.85, 'rgba(255,255,255,0)');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function Network({ targetId, interactive }: { targetId: string; interactive: boolean }) {
  const { viewport, invalidate } = useThree();
  const t0 = useRef(performance.now());
  const group = useRef<THREE.Group>(null);
  const pointer = useRef(new THREE.Vector2(999, 999));
  const hovering = useRef(false);
  const strength = useRef(0);

  // Right side on wide screens; centred and fainter on narrow ones.
  const wide = viewport.width > 9;
  const netW = wide ? Math.min(6, viewport.width * 0.32) : viewport.width * 0.9;
  const netH = wide ? Math.min(4.6, viewport.height * 0.58) : viewport.height * 0.45;
  const offsetX = wide ? viewport.width * 0.3 : 0;
  const offsetY = wide ? 0.3 : -viewport.height * 0.1;

  const net = useMemo(() => buildNet(netW, netH), [netW, netH]);
  const act = useMemo(() => new Float32Array(net.nodes.length), [net]);

  const nodeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(net.nodes.flatMap((p) => [p.x, p.y, p.z])), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(net.nodes.length * 3), 3));
    return g;
  }, [net]);
  const haloGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(net.nodes.length * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(net.nodes.length * 3), 3));
    return g;
  }, [net, nodeGeo]);
  const edgeGeo = useMemo(() => {
    const pos: number[] = [];
    net.edges.forEach(({ a, b }) => pos.push(...net.nodes[a].toArray(), ...net.nodes[b].toArray()));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(net.edges.length * 6), 3));
    return g;
  }, [net]);
  const pulseGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(net.edges.length * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(net.edges.length * 3), 3));
    return g;
  }, [net]);

  const hardDot = useMemo(() => makeDot(false), []);
  const softDot = useMemo(() => makeDot(true), []);

  const C = useMemo(
    () => ({
      nodeRest: new THREE.Color('#8f8af5'),
      nodeHot: new THREE.Color('#f5b971'),
      edgeRest: new THREE.Color('#4a47a8'),
      edgeHot: new THREE.Color('#d7d4ff'),
      pulse: new THREE.Color('#ffd9a3'),
      tmp: new THREE.Color(),
    }),
    [],
  );

  const paint = (time: number, k = 0.12) => {
    const s = strength.current;
    const { nodes, edges, inEdges, layerOf } = net;
    const px = pointer.current.x - offsetX;
    const py = pointer.current.y - offsetY;
    let changed = false;

    // forward pass: proximity to the cursor activates nodes, activation flows layer by layer
    for (let l = 0; l < LAYERS.length; l++) {
      for (let i = 0; i < nodes.length; i++) {
        if (layerOf[i] !== l) continue;
        const d = Math.hypot(nodes[i].x - px, nodes[i].y - py);
        let target = d < HIT_RADIUS ? (1 - d / HIT_RADIUS) * s : 0;
        for (const e of inEdges[i]) target = Math.max(target, act[edges[e].a] * edges[e].w * 0.92);
        const next = act[i] + (target - act[i]) * k;
        if (Math.abs(next - act[i]) > 0.0008) changed = true;
        act[i] = next;
      }
    }

    const nc = nodeGeo.attributes.color.array as Float32Array;
    const hc = haloGeo.attributes.color.array as Float32Array;
    const hp = haloGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < nodes.length; i++) {
      C.tmp.copy(C.nodeRest).lerp(C.nodeHot, Math.min(1, act[i] * 1.4)).toArray(nc, i * 3);
      C.nodeHot.toArray(hc, i * 3);
      // hidden (behind the camera) unless the node is active
      hp[i * 3] = nodes[i].x;
      hp[i * 3 + 1] = nodes[i].y;
      hp[i * 3 + 2] = act[i] > 0.08 ? -0.01 : 100;
    }
    const ec = edgeGeo.attributes.color.array as Float32Array;
    const pp = pulseGeo.attributes.position.array as Float32Array;
    const pc = pulseGeo.attributes.color.array as Float32Array;
    edges.forEach((e, k) => {
      const a = act[e.a] * e.w;
      C.tmp.copy(C.edgeRest).lerp(C.edgeHot, Math.min(1, a * 1.3));
      C.tmp.toArray(ec, k * 6);
      C.tmp.toArray(ec, k * 6 + 3);
      const t = (time * 0.7 + e.phase) % 1;
      const A = nodes[e.a];
      const B = nodes[e.b];
      pp[k * 3] = A.x + (B.x - A.x) * t;
      pp[k * 3 + 1] = A.y + (B.y - A.y) * t;
      pp[k * 3 + 2] = a > 0.12 ? 0.01 : 100;
      C.pulse.toArray(pc, k * 3);
    });
    nodeGeo.attributes.color.needsUpdate = true;
    haloGeo.attributes.color.needsUpdate = true;
    haloGeo.attributes.position.needsUpdate = true;
    edgeGeo.attributes.color.needsUpdate = true;
    pulseGeo.attributes.position.needsUpdate = true;
    pulseGeo.attributes.color.needsUpdate = true;
    return changed;
  };

  // Static first frame.
  useEffect(() => {
    paint(0);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [net]);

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
    // frame-rate independent easing
    const dt = Math.min(delta, 0.1) * 60;
    const ease = (r: number) => 1 - Math.pow(1 - r, dt);
    strength.current += ((hovering.current ? 1 : 0) - strength.current) * ease(0.1);
    const changed = paint((performance.now() - t0.current) / 1000, ease(0.12));
    if (group.current) {
      const s = strength.current;
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, (pointer.current.x - offsetX) * 0.04 * s, ease(0.1));
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -(pointer.current.y - offsetY) * 0.04 * s, ease(0.1));
    }
    // keep rendering only while hovering or while settling back to rest
    if (hovering.current || changed || strength.current > 0.002) invalidate();
  });

  return (
    <group ref={group} position={[offsetX, offsetY, 0]}>
      <lineSegments geometry={edgeGeo} frustumCulled={false}>
        <lineBasicMaterial vertexColors transparent opacity={wide ? 0.45 : 0.25} depthWrite={false} />
      </lineSegments>
      <points geometry={haloGeo} frustumCulled={false}>
        <pointsMaterial map={softDot} size={0.6} vertexColors transparent opacity={0.45} depthWrite={false} sizeAttenuation />
      </points>
      <points geometry={nodeGeo} frustumCulled={false}>
        <pointsMaterial map={hardDot} size={0.17} vertexColors transparent opacity={wide ? 1 : 0.55} depthWrite={false} sizeAttenuation />
      </points>
      <points geometry={pulseGeo} frustumCulled={false}>
        <pointsMaterial map={softDot} size={0.18} vertexColors transparent depthWrite={false} sizeAttenuation />
      </points>
    </group>
  );
}

export default function HeroScene({ targetId = 'hero' }: { targetId?: string }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas dpr={[1, 2]} frameloop="demand" camera={{ position: [0, 0, 10], fov: 50 }} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: 'none' }}>
      <Network targetId={targetId} interactive={!reduced} />
    </Canvas>
  );
}
