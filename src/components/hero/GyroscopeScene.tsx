"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type Pointer = RefObject<{ x: number; y: number }>;
type Progress = RefObject<number>;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Studio reflections so the dark metal rings read as metal, not as black. */
function StudioEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    scene.environment = environment;
    return () => {
      scene.environment = null;
      environment.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

const RINGS = [
  { radius: 1.52, tube: 0.036, tilt: [Math.PI / 2, 0, 0.12], spin: 0.55, depth: -0.62 },
  { radius: 1.16, tube: 0.03, tilt: [Math.PI / 3.1, 0.24, Math.PI / 4], spin: 0.85, depth: 0 },
  { radius: 0.82, tube: 0.026, tilt: [0, Math.PI / 2, 0], spin: 0.4, depth: 0.62 },
] as const;

function Gyroscope({ pointer, progress }: { pointer: Pointer; progress: Progress }) {
  const assembly = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Group | null)[]>([]);
  const cores = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const p = progress.current ?? 0;
    const separate = easeInOut(clamp01(p / 0.55));
    const align = easeInOut(clamp01((p - 0.5) / 0.5));
    // Frame-rate independent smoothing.
    const smooth = 1 - Math.pow(0.0015, step);

    const group = assembly.current;
    if (group) {
      group.rotation.x = lerp(
        group.rotation.x,
        (pointer.current?.y ?? 0) * 0.26 - align * 0.4,
        smooth,
      );
      group.rotation.y = lerp(
        group.rotation.y,
        (pointer.current?.x ?? 0) * 0.38 + align * 0.85,
        smooth,
      );
      group.rotation.z = lerp(group.rotation.z, align * 0.18, smooth);
      group.position.y = lerp(group.position.y, -p * 0.7, smooth);
      group.scale.setScalar(lerp(group.scale.x, 1 - p * 0.1, smooth));
    }

    RINGS.forEach((ring, index) => {
      const node = rings.current[index];
      if (!node) return;
      // Each ring keeps spinning on its own axis, like a real gimbal.
      const spinner = node.children[0] as THREE.Mesh | undefined;
      if (spinner) spinner.rotation.z += step * ring.spin;

      // Separation in depth, then every ring settles into one plane.
      node.position.z = lerp(node.position.z, separate * ring.depth, smooth);
      node.rotation.x = lerp(node.rotation.x, ring.tilt[0] * (1 - align), smooth);
      node.rotation.y = lerp(node.rotation.y, ring.tilt[1] * (1 - align), smooth);
      node.rotation.z = lerp(node.rotation.z, ring.tilt[2] * (1 - align), smooth);
    });

    if (cores.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.05;
      cores.current.scale.setScalar(pulse + align * 0.25);
      cores.current.rotation.y += step * 0.25;
    }
  });

  return (
    <group ref={assembly}>
      {RINGS.map((ring, index) => (
        <group
          key={ring.radius}
          ref={(node) => {
            rings.current[index] = node;
          }}
          rotation={ring.tilt as unknown as [number, number, number]}
        >
          <mesh castShadow={false} receiveShadow={false}>
            <torusGeometry args={[ring.radius, ring.tube, 24, 160]} />
            <meshStandardMaterial
              color="#1b1b26"
              metalness={1}
              roughness={0.3}
              envMapIntensity={2.3}
            />
          </mesh>
          {/* A hairline of violet caught along the ring's inner edge. */}
          <mesh>
            <torusGeometry args={[ring.radius - 0.022, 0.004, 8, 160]} />
            <meshBasicMaterial
              color="#7C5CFF"
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      <group ref={cores}>
        <mesh>
          <icosahedronGeometry args={[0.19, 3]} />
          <meshStandardMaterial
            color="#2a1a5e"
            emissive="#7C5CFF"
            emissiveIntensity={5.2}
            roughness={0.25}
            metalness={0.2}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshBasicMaterial
            color="#7C5CFF"
            transparent
            opacity={0.24}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.46, 32, 32]} />
          <meshBasicMaterial
            color="#9C86FF"
            transparent
            opacity={0.11}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      <pointLight color="#7C5CFF" intensity={9} distance={5} decay={2} />
    </group>
  );
}

export default function GyroscopeScene({ active }: { active: boolean }) {
  const pointer = useRef({ x: 0, y: 0 });
  const progress = useRef(0);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      progress.current = clamp01(window.scrollY / (window.innerHeight * 0.85));
    };
    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.4], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      performance={{ min: 0.5 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
      }}
      aria-hidden
    >
      <StudioEnvironment />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3.4, 4.2, 5]} intensity={2.8} color="#F2F0EA" />
      <directionalLight position={[-1.5, 2.4, -4]} intensity={1.6} color="#F2F0EA" />
      <directionalLight position={[-4, -2, 2]} intensity={0.5} color="#4FD8E8" />
      <Gyroscope pointer={pointer} progress={progress} />
    </Canvas>
  );
}
