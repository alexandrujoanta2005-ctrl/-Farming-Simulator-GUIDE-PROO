import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles, ContactShadows } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// Scene constants (feel / look)
const TURNTABLE_SPEED = 0.18; // rad/s hero tractor
const BG_TRACTOR_SPEED = 2.2; // units/s
const CAM_SWAY = 0.35;
const HERO_X = 3.6;

function stripeTexture(a: string, b: string, rows = 48) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d")!;
  for (let i = 0; i < rows; i++) {
    g.fillStyle = i % 2 ? a : b;
    g.fillRect(0, (i * 256) / rows, 256, 256 / rows + 1);
  }
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Wheel({ r, w, spin }: { r: number; w: number; spin: React.RefObject<number> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => { if (ref.current) ref.current.rotation.x = spin.current ?? 0; });
  const lugs = useMemo(() => Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2), []);
  return (
    <group ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[r, r, w, 28]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.9} />
      </mesh>
      {lugs.map((a) => (
        <mesh key={a} position={[0, Math.cos(a) * r, Math.sin(a) * r]} rotation={[a, 0, 0]}>
          <boxGeometry args={[w * 1.02, r * 0.12, r * 0.22]} />
          <meshStandardMaterial color="#111" roughness={1} />
        </mesh>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[r * 0.6, r * 0.6, w * 1.05, 20]} />
        <meshStandardMaterial color="#d9c33a" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function Tractor({ color = "#2f8f2f", moving = false }: { color?: string; moving?: boolean }) {
  const spin = useRef(0);
  useFrame((_, d) => { if (moving) spin.current += Math.min(d, 0.05) * 2.5; });
  const paint = { color, metalness: 0.35, roughness: 0.35 } as const;
  return (
    <group>
      {/* chassis + hood */}
      <mesh position={[0, 1.05, 0.55]} castShadow>
        <boxGeometry args={[1.1, 0.8, 2.3]} />
        <meshStandardMaterial {...paint} />
      </mesh>
      <mesh position={[0, 1.25, 1.75]} castShadow>
        <boxGeometry args={[1.0, 0.55, 0.15]} />
        <meshStandardMaterial color="#222" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* headlights */}
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 1.3, 1.84]}>
          <boxGeometry args={[0.2, 0.12, 0.04]} />
          <meshStandardMaterial color="#fffbe0" emissive="#fff4b0" emissiveIntensity={2} />
        </mesh>
      ))}
      {/* cab */}
      <mesh position={[0, 1.6, -0.75]} castShadow>
        <boxGeometry args={[1.5, 0.35, 1.5]} />
        <meshStandardMaterial {...paint} />
      </mesh>
      <mesh position={[0, 2.35, -0.75]}>
        <boxGeometry args={[1.4, 1.15, 1.4]} />
        <meshPhysicalMaterial color="#9fd3c0" transmission={0.6} roughness={0.05} thickness={0.2} transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 3.0, -0.75]} castShadow>
        <boxGeometry args={[1.6, 0.14, 1.6]} />
        <meshStandardMaterial {...paint} />
      </mesh>
      {/* pillars */}
      {[[-0.68, -0.08], [0.68, -0.08], [-0.68, -1.42], [0.68, -1.42]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x!, 2.35, z!]}>
          <boxGeometry args={[0.07, 1.15, 0.07]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
      ))}
      {/* exhaust */}
      <mesh position={[0.4, 2.1, 1.2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 1.3, 10]} />
        <meshStandardMaterial color="#333" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* fenders */}
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 1.75, -0.8]} castShadow>
          <boxGeometry args={[0.6, 0.08, 1.6]} />
          <meshStandardMaterial {...paint} />
        </mesh>
      ))}
      {/* wheels */}
      {[-0.95, 0.95].map((x) => (
        <group key={`r${x}`} position={[x, 0.9, -0.8]}><Wheel r={0.9} w={0.55} spin={spin} /></group>
      ))}
      {[-0.8, 0.8].map((x) => (
        <group key={`f${x}`} position={[x, 0.5, 1.25]}><Wheel r={0.5} w={0.35} spin={spin} /></group>
      ))}
    </group>
  );
}

function Combine() {
  return (
    <group>
      <mesh position={[0, 1.6, 0]} castShadow><boxGeometry args={[2, 1.8, 3.6]} /><meshStandardMaterial color="#c9a227" roughness={0.4} metalness={0.3} /></mesh>
      <mesh position={[0, 2.9, 1]} castShadow><boxGeometry args={[1.3, 0.9, 1.2]} /><meshPhysicalMaterial color="#9fd3c0" transparent opacity={0.6} roughness={0.05} /></mesh>
      <mesh position={[0, 0.7, 2.6]} castShadow><boxGeometry args={[4.5, 0.6, 0.9]} /><meshStandardMaterial color="#8a6d12" /></mesh>
      {[-1.05, 1.05].map((x) => (
        <mesh key={x} position={[x, 0.75, 0.8]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.75, 0.75, 0.5, 20]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
      ))}
    </group>
  );
}

function Cloud({ position, scale }: { position: [number, number, number]; scale: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!ref.current) return;
    ref.current.position.x += Math.min(d, 0.05) * 0.6;
    if (ref.current.position.x > 60) ref.current.position.x = -60;
  });
  const puffs = useMemo(() => Array.from({ length: 6 }, (_, i) => [i * 1.6 - 4, Math.sin(i) * 0.6, Math.cos(i * 2) * 0.8, 1.4 + (i % 3) * 0.5] as const), []);
  return (
    <group ref={ref} position={position} scale={scale}>
      {puffs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 12, 10]} /><meshStandardMaterial color="#fff5e6" roughness={1} transparent opacity={0.9} /></mesh>
      ))}
    </group>
  );
}

function World({ onReady, heroColor }: { onReady: () => void; heroColor?: string | undefined }) {
  const hero = useRef<THREE.Group>(null);
  const bg = useRef<THREE.Group>(null);
  const readyFired = useRef(false);
  const field = useMemo(() => { const t = stripeTexture("#4d7a2a", "#3b6420"); t.repeat.set(6, 6); return t; }, []);
  const wheat = useMemo(() => { const t = stripeTexture("#d7b44a", "#c39c34", 64); t.repeat.set(4, 4); return t; }, []);

  useFrame(({ camera, clock, size }, delta) => {
    const narrow = size.width / size.height < 1;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    if (hero.current) hero.current.rotation.y += dt * TURNTABLE_SPEED;
    if (bg.current) {
      bg.current.position.x += dt * BG_TRACTOR_SPEED;
      if (bg.current.position.x > 40) bg.current.position.x = -40;
    }
    camera.position.x = Math.sin(t * 0.12) * CAM_SWAY * 4;
    camera.position.y = 3.2 + Math.sin(t * 0.2) * CAM_SWAY;
    camera.position.z = narrow ? 15 : 8.5;
    camera.lookAt(narrow ? HERO_X * 0.9 : HERO_X * 0.45, narrow ? 3 : 1.8, 0);
    if (!readyFired.current) { readyFired.current = true; onReady(); }
  });

  return (
    <>
      <color attach="background" args={["#e9c98a"]} />
      <fog attach="fog" args={["#d8c08a", 25, 90]} />
      <hemisphereLight args={["#ffe9b8", "#2d4a1a", 0.7]} />
      <directionalLight position={[-12, 14, 8]} intensity={2.4} color="#ffd59a" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
      <pointLight position={[HERO_X, 1, 3]} color="#a8ff3c" intensity={6} distance={8} />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} />
        <Lightformer intensity={1.2} color="#ffcf8a" position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 1, 1]} />
        <Lightformer intensity={0.8} color="#a8ff3c" position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[20, 1, 1]} />
      </Environment>

      {/* sky dome */}
      <mesh scale={150}>
        <sphereGeometry args={[1, 32, 16]} />
        <shaderMaterial side={THREE.BackSide} depthWrite={false} uniforms={{}}
          vertexShader={"varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }"}
          fragmentShader={"varying vec3 p; void main(){ float h = clamp(p.y*1.6,0.,1.); vec3 c = mix(vec3(1.0,0.78,0.45), vec3(0.32,0.55,0.75), h); gl_FragColor = vec4(c,1.); }"} />
      </mesh>

      {/* fields */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial map={field} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[18, 0.02, -25]} receiveShadow>
        <planeGeometry args={[40, 30]} />
        <meshStandardMaterial map={wheat} roughness={1} />
      </mesh>
      {/* hills */}
      {[[-40, -70, 18], [10, -80, 24], [55, -65, 16]].map(([x, z, r]) => (
        <mesh key={String(x)} position={[x!, -r! * 0.6, z!]}><sphereGeometry args={[r!, 24, 12]} /><meshStandardMaterial color="#3f6b2c" roughness={1} /></mesh>
      ))}
      {/* barn + silo */}
      <group position={[-30, 0, -52]}>
        <mesh position={[0, 3, 0]} castShadow><boxGeometry args={[8, 6, 6]} /><meshStandardMaterial color="#8e2b22" /></mesh>
        <mesh position={[0, 7.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><cylinderGeometry args={[4.6, 4.6, 6.2, 3]} /><meshStandardMaterial color="#5a5a5a" /></mesh>
        <mesh position={[6, 5, 0]}><cylinderGeometry args={[1.6, 1.6, 10, 20]} /><meshStandardMaterial color="#b8b8b8" metalness={0.6} roughness={0.35} /></mesh>
      </group>

      <Cloud position={[-20, 22, -50]} scale={2} />
      <Cloud position={[15, 26, -60]} scale={2.6} />
      <Cloud position={[40, 20, -45]} scale={1.6} />

      <group ref={hero} position={[HERO_X, 0, 0.5]}><Tractor color={heroColor || "#2f8f2f"} /></group>
      <ContactShadows position={[HERO_X, 0.01, 0.5]} opacity={0.55} scale={10} blur={2.4} far={4} />

      <group ref={bg} position={[-20, 0, -18]} rotation-y={Math.PI / 2} scale={0.9}><Tractor color="#2a6fb0" moving /></group>
      <group position={[14, 0, -22]} rotation-y={-0.6}><Combine /></group>

      <Sparkles count={60} scale={[14, 5, 10]} position={[0, 2.5, 0]} size={3} speed={0.3} color="#b8ff4a" opacity={0.7} />
    </>
  );
}

export default function FarmScene({ active, onReady, heroColor }: { active: boolean; onReady: () => void; heroColor?: string | undefined }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 3.2, 8.5], fov: 42 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <World onReady={onReady} heroColor={heroColor} />
    </Canvas>
  );
}
