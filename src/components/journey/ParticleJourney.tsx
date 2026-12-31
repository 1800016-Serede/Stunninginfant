"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { buildShapes } from "./formations";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const vertexShader = `
attribute vec3 aPos0;
attribute vec3 aPos1;
attribute vec3 aPos2;
attribute vec3 aPos3;
attribute vec3 aPos4;
attribute vec3 aDir;
attribute float aSize;
attribute float aSeed;

uniform float uT;
uniform vec3 uLight;
uniform vec3 uPointer;
uniform float uPointerStrength;
uniform float uScatter;
uniform float uPixelRatio;
uniform float uTime;

varying float vGlow;

void main() {
  float t = clamp(uT, 0.0, 4.0);

  vec3 p = aPos0;
  p = mix(p, aPos1, smoothstep(0.0, 1.0, clamp(t, 0.0, 1.0)));
  p = mix(p, aPos2, smoothstep(0.0, 1.0, clamp(t - 1.0, 0.0, 1.0)));
  p = mix(p, aPos3, smoothstep(0.0, 1.0, clamp(t - 2.0, 0.0, 1.0)));
  p = mix(p, aPos4, smoothstep(0.0, 1.0, clamp(t - 3.0, 0.0, 1.0)));

  // Break apart between stops, then re-form at the next one.
  float f = clamp(t - floor(t), 0.0, 1.0);
  float burst = sin(3.14159265 * f);
  p += aDir * burst * uScatter * (0.35 + aSeed * 0.65);

  // The field breathes even when the visitor stops scrolling.
  p.x += sin(uTime * 0.4 + aSeed * 40.0) * 0.006;
  p.y += cos(uTime * 0.32 + aSeed * 33.0) * 0.006;

  // The cursor nudges nearby fragments.
  vec3 away = p - uPointer;
  float d = length(away);
  p += normalize(away + vec3(0.0001)) * smoothstep(1.15, 0.0, d) * uPointerStrength;

  vGlow = smoothstep(2.1, 0.0, distance(p, uLight));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aSize * uPixelRatio * (13.0 / max(-mv.z, 0.1)) * (0.8 + vGlow * 1.9);
  gl_Position = projectionMatrix * mv;
}
`;

const fragmentShader = `
uniform vec3 uColorBase;
uniform vec3 uColorLight;

varying float vGlow;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.05, d);
  vec3 col = mix(uColorBase, uColorLight, clamp(vGlow, 0.0, 1.0));
  gl_FragColor = vec4(col, a * (0.45 + vGlow * 0.55));
}
`;

function Field({ count, anchors }: { count: number; anchors: string[] }) {
  const { camera, gl } = useThree();
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const guideRef = useRef<THREE.Group>(null);
  const farRef = useRef<THREE.Points>(null);
  const parallax = useRef(new THREE.Vector2(0, 0));

  const shapes = useMemo(() => buildShapes(count), [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const dirs = new Float32Array(count * 3);
    let rand = 1234567;
    const next = () => {
      rand = (rand * 16807) % 2147483647;
      return rand / 2147483647;
    };

    for (let i = 0; i < count; i++) {
      seeds[i] = next();
      sizes[i] = 0.55 + next() * 1.15;
      const theta = next() * Math.PI * 2;
      const phi = Math.acos(next() * 2 - 1);
      const r = 0.35 + next() * 0.9;
      dirs[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      dirs[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
      dirs[i * 3 + 2] = Math.cos(phi) * r * 0.7;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(shapes[0].positions.slice(), 3));
    geo.setAttribute("aPos0", new THREE.BufferAttribute(shapes[0].positions, 3));
    geo.setAttribute("aPos1", new THREE.BufferAttribute(shapes[1].positions, 3));
    geo.setAttribute("aPos2", new THREE.BufferAttribute(shapes[2].positions, 3));
    geo.setAttribute("aPos3", new THREE.BufferAttribute(shapes[3].positions, 3));
    geo.setAttribute("aPos4", new THREE.BufferAttribute(shapes[4].positions, 3));
    geo.setAttribute("aDir", new THREE.BufferAttribute(dirs, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    return geo;
  }, [count, shapes]);

  useEffect(() => {
  }, [geometry]);

  // A distant shell of dust behind the sculpture: slower, dimmer and offset
  // the other way, which is what makes the field read as depth.
  const farGeometry = useMemo(() => {
    const far = 900;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(far * 3);
    let rand = 987654321;
    const next = () => {
      rand = (rand * 16807) % 2147483647;
      return rand / 2147483647;
    };
    for (let i = 0; i < far; i++) {
      const theta = next() * Math.PI * 2;
      const phi = Math.acos(next() * 2 - 1);
      const r = 6.5 + next() * 5.5;
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
      positions[i * 3 + 2] = Math.cos(phi) * r * 0.6 - 2.5;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uT: { value: 0 },
      uLight: { value: new THREE.Vector3(0, 0, 0.35) },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uPointerStrength: { value: 0.16 },
      uScatter: { value: 0.42 },
      uPixelRatio: { value: 1 },
      uTime: { value: 0 },
      uColorBase: { value: new THREE.Color("#8b87a8") },
      uColorLight: { value: new THREE.Color("#a48cff") },
    }),
    [],
  );

  const offsets = useRef<number[]>([]);
  const ndc = useRef(new THREE.Vector2(0, 0));
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointerWorld = useMemo(() => new THREE.Vector3(), []);
  const tRef = useRef(0);

  useEffect(() => {
    const mat = materialRef.current;
    if (mat) mat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 1.75);
  }, [gl, uniforms]);

  useEffect(() => {
    const measure = () => {
      offsets.current = anchors.map((id) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
    };
    measure();
    const settle = window.setTimeout(measure, 700);
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("resize", measure);
    };
  }, [anchors]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      ndc.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1,
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    // R3F copies the uniforms object onto the material, so the live values
    // must be written through the material, not the object created above.
    const u = materialRef.current?.uniforms;
    if (!u) return;

    const o = offsets.current;
    const scroll = window.scrollY;

    // A stop is settled when its section reaches the top of the viewport, and
    // the field only starts breaking apart once that section is half read.
    let target = 0;
    if (o.length > 1) {
      let i = 0;
      while (i < o.length - 2 && scroll > o[i + 1]) i++;
      const span = Math.max(1, (o[i + 1] ?? o[i] + 1) - o[i]);
      const local = smoothstep(0.45, 1, clamp((scroll - o[i]) / span, 0, 1));
      const step = 4 / (o.length - 1);
      target = (i + local) * step;
    }

    tRef.current += (target - tRef.current) * (1 - Math.exp(-6 * Math.min(delta, 0.05)));
    const t = clamp(tRef.current, 0, 4);

    const seg = Math.min(Math.floor(t), shapes.length - 2);
    const f = clamp(t - seg, 0, 1);
    const a = shapes[seg].light;
    const b = shapes[seg + 1].light;
    u.uLight.value.set(
      a[0] + (b[0] - a[0]) * f + Math.sin(state.clock.elapsedTime * 0.4) * 0.05,
      a[1] + (b[1] - a[1]) * f + Math.cos(state.clock.elapsedTime * 0.33) * 0.05,
      a[2] + (b[2] - a[2]) * f,
    );

    raycaster.setFromCamera(ndc.current, camera);
    raycaster.ray.at(camera.position.z, pointerWorld);
    u.uPointer.value.copy(pointerWorld);
    // R3F uniforms are mutable objects read by the renderer every frame; that
    // is the intended contract, so the immutability rule does not apply here.
    // eslint-disable-next-line react-hooks/immutability
    u.uT.value = t;
    u.uTime.value = state.clock.elapsedTime;

    if (guideRef.current) {
      guideRef.current.position.copy(u.uLight.value);
    }
    // The field turns and slides with the cursor so the composition has
    // parallax instead of behaving like a flat backdrop.
    const drift = Math.sin(state.clock.elapsedTime * 0.12) * 0.06;
    const ease = Math.min(1, delta * 2.2);
    parallax.current.x += (ndc.current.x * 0.16 - parallax.current.x) * ease;
    parallax.current.y += (ndc.current.y * 0.1 - parallax.current.y) * ease;

    if (pointsRef.current) {
      pointsRef.current.rotation.y = drift + parallax.current.x;
      pointsRef.current.rotation.x = -parallax.current.y;
      pointsRef.current.position.x = parallax.current.x * 0.5;
      pointsRef.current.position.y = parallax.current.y * 0.3;
    }
    if (farRef.current) {
      farRef.current.rotation.y = drift * -0.4 - parallax.current.x * 0.5;
      farRef.current.rotation.x = parallax.current.y * 0.35;
      farRef.current.position.x = -parallax.current.x * 0.35;
      farRef.current.position.y = -parallax.current.y * 0.2;
    }
  });

  return (
    <>
      <points ref={farRef} geometry={farGeometry} frustumCulled={false}>
        <pointsMaterial
          color="#6d6790"
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>

      <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <group ref={guideRef}>
        <mesh>
          <sphereGeometry args={[0.02, 16, 16]} />
          <meshBasicMaterial color="#f2f0ea" toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshBasicMaterial
            color="#7c5cff"
            transparent
            opacity={0.14}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        <pointLight color="#7c5cff" intensity={1.5} distance={2.6} />
      </group>
    </>
  );
}

export default function ParticleJourney({ mobile = false }: { mobile?: boolean }) {
  const count = mobile ? 1600 : 5200;
  const anchors = useMemo(
    () =>
      mobile
        ? ["top", "work", "contact"]
        : ["top", "services", "work", "experience", "contact"],
    [mobile],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 4.2], fov: 45 }}
      >
        <Field count={count} anchors={anchors} />
      </Canvas>
    </div>
  );
}
