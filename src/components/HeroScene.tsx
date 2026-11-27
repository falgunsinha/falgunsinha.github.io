import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/** A slowly rotating "neural constellation": nodes on a deformed sphere joined to near neighbours. */
function Constellation({ count = 220, radius = 3.2 }) {
  const group = useRef<THREE.Group>(null);

  const { points, lines, colors } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      const jitter = 1 + (Math.sin(i * 12.9898) * 0.5) * 0.22;
      pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(radius * jitter));
    }
    const segs: number[] = [];
    const maxDist = radius * 0.42;
    for (let i = 0; i < pts.length; i++) {
      let links = 0;
      for (let j = i + 1; j < pts.length && links < 3; j++) {
        if (pts[i].distanceTo(pts[j]) < maxDist) {
          segs.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
          links++;
        }
      }
    }
    const indigo = new THREE.Color('#8b85ff');
    const amber = new THREE.Color('#f5b971');
    const cols: number[] = [];
    pts.forEach((_, i) => {
      const c = i % 9 === 0 ? amber : indigo;
      cols.push(c.r, c.g, c.b);
    });
    return {
      points: new Float32Array(pts.flatMap((p) => [p.x, p.y, p.z])),
      lines: new Float32Array(segs),
      colors: new Float32Array(cols),
    };
  }, [count, radius]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += delta * 0.06;
    const { x, y } = state.pointer;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, y * 0.25, 0.04);
    g.position.x = THREE.MathUtils.lerp(g.position.x, x * 0.35, 0.04);
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06} vertexColors transparent opacity={0.95} sizeAttenuation depthWrite={false} />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#6d67f0" transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
      <Float speed={1.2} rotationIntensity={0.6} floatIntensity={0.4}>
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial color="#f5b971" wireframe transparent opacity={0.35} />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene() {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8.5], fov: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={reduced ? 'demand' : 'always'}
    >
      <group position={[2.4, 0, 0]}>
        <Constellation />
      </group>
      <Sparkles count={120} scale={[16, 9, 6]} size={1.6} speed={0.25} color="#c7c3fb" opacity={0.6} />
    </Canvas>
  );
}
