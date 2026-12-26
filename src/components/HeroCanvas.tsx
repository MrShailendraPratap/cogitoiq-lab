"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { Hand, RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react";
import { HeroCanvasFallback } from "./HeroCanvasFallback";
import {
  HandGestureTracker,
  type GestureControlValues,
} from "./HandGestureTracker";

interface SimulationParams {
  massScale: number;
  orbitalVelocity: number;
  timeDilation: number;
}

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <HeroCanvasFallback note="Interactive 3D view paused (WebGL unavailable on this device)" />
      );
    }
    return this.props.children;
  }
}

/** Curved spacetime gravity-well wireframe grid */
function SpacetimeGrid({
  massScale,
  timeDilation,
}: {
  massScale: number;
  timeDilation: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(14, 14, 46, 46);
    geo.rotateX(-Math.PI / 2);
    const count = geo.attributes.position.count;
    geo.setAttribute(
      "color",
      new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    );
    return geo;
  }, []);

  const baseCoords = useMemo(() => {
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      arr[i * 2] = pos.getX(i);
      arr[i * 2 + 1] = pos.getZ(i);
    }
    return arr;
  }, [geometry]);

  const scratch = useMemo(
    () => ({
      cyan: new THREE.Color("#38BDF8"),
      amber: new THREE.Color("#F5A623"),
      coral: new THREE.Color("#FF5442"),
      deep: new THREE.Color("#1d3557"),
      temp: new THREE.Color(),
    }),
    []
  );

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05) * timeDilation;
    pulseRef.current += dt;

    const geo = mesh.geometry as THREE.BufferGeometry;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colorAttr = geo.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < pos.count; i++) {
      const x = baseCoords[i * 2];
      const z = baseCoords[i * 2 + 1];
      const r = Math.sqrt(x * x + z * z);

      // Smooth gravitational potential well with subtle harmonic ripple
      const wellDepth = (-3.6 * massScale) / Math.pow(r * 0.72 + 1.05, 1.35);
      const ripple =
        Math.sin(r * 1.45 - pulseRef.current * 1.8) * 0.055 * massScale;
      const y = wellDepth + ripple;
      pos.setY(i, y);

      // Color gradient: deep slate-blue far away -> cyan rim -> amber/coral throat
      const t = Math.min(1, Math.max(0, -wellDepth / 3.0));
      if (t < 0.45) {
        scratch.temp.lerpColors(scratch.deep, scratch.cyan, t / 0.45);
      } else if (t < 0.8) {
        scratch.temp.lerpColors(
          scratch.cyan,
          scratch.amber,
          (t - 0.45) / 0.35
        );
      } else {
        scratch.temp.lerpColors(
          scratch.amber,
          scratch.coral,
          (t - 0.8) / 0.2
        );
      }
      colorAttr.setXYZ(i, scratch.temp.r, scratch.temp.g, scratch.temp.b);
    }

    pos.needsUpdate = true;
    colorAttr.needsUpdate = true;
    mesh.rotation.y += dt * 0.06;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} position={[0, 0.75, 0]}>
      <meshBasicMaterial wireframe vertexColors transparent opacity={0.78} />
    </mesh>
  );
}

/** Single glowing orbiting body with curved light trail */
function OrbitalTrail({
  radius,
  tiltX,
  tiltZ,
  speed,
  color,
  phase,
  size,
  massScale,
  orbitalVelocity,
  timeDilation,
}: {
  radius: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
  color: string;
  phase: number;
  size: number;
  massScale: number;
  orbitalVelocity: number;
  timeDilation: number;
}) {
  const angleRef = useRef(phase);
  const planetRef = useRef<THREE.Mesh>(null);
  const trailLineRef = useRef<THREE.Line>(null);
  const trailPointsCount = 54;

  const lineObject = useMemo(() => {
    const pos = new Float32Array(trailPointsCount * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
    });
    return new THREE.Line(geo, mat);
  }, [color]);

  const computePos = (angle: number) => {
    const r = radius;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const yWell = (-3.6 * massScale) / Math.pow(r * 0.72 + 1.05, 1.35) + 0.92;
    return [x, yWell, z] as const;
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * timeDilation;
    const keplerBoost = Math.sqrt(Math.max(0.25, massScale));
    angleRef.current += dt * speed * orbitalVelocity * keplerBoost;

    const head = computePos(angleRef.current);
    if (planetRef.current) {
      planetRef.current.position.set(head[0], head[1], head[2]);
    }

    const line = trailLineRef.current;
    if (!line) return;
    const attr = line.geometry.attributes.position as THREE.BufferAttribute;
    const step = 0.055;
    for (let i = 0; i < trailPointsCount; i++) {
      const p = computePos(angleRef.current - i * step);
      attr.setXYZ(i, p[0], p[1], p[2]);
    }
    attr.needsUpdate = true;
  });

  return (
    <group rotation={[tiltX, 0, tiltZ]}>
      <primitive ref={trailLineRef} object={lineObject} />
      <mesh ref={planetRef}>
        <sphereGeometry args={[size, 20, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.0}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/** Ambient drifting cyan/amber dust particles */
function OrbitalParticles({
  timeDilation,
  massScale,
}: {
  timeDilation: number;
  massScale: number;
}) {
  const ref = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 180;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cCyan = new THREE.Color("#38BDF8");
    const cAmber = new THREE.Color("#F5A623");
    const cCoral = new THREE.Color("#FF5442");

    for (let i = 0; i < count; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const r = 1.4 + ((i * 73) % 100) * 0.055;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = ((i % 20) - 10) * 0.14;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const pick = i % 3 === 0 ? cCyan : i % 3 === 1 ? cAmber : cCoral;
      col[i * 3] = pick.r;
      col[i * 3 + 1] = pick.g;
      col[i * 3 + 2] = pick.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y +=
      Math.min(delta, 0.05) * 0.12 * timeDilation * Math.sqrt(massScale);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
      />
    </points>
  );
}

/** Central glowing gravity source */
function SingularityCore({ massScale }: { massScale: number }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.04;
    if (coreRef.current) {
      const s = (0.34 + massScale * 0.22) * pulse;
      coreRef.current.scale.setScalar(s);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.65;
      ringRef.current.scale.setScalar(0.55 + massScale * 0.26);
    }
  });

  return (
    <group position={[0, -0.35 - (massScale - 1) * 0.42, 0]}>
      <mesh ref={coreRef}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#F5A623"
          emissiveIntensity={2.6}
          roughness={0.1}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[1.25, 0.04, 16, 64]} />
        <meshBasicMaterial color="#FF5442" transparent opacity={0.85} />
      </mesh>
      <pointLight color="#F5A623" intensity={2.6} distance={9} />
      <pointLight color="#38BDF8" intensity={1.8} distance={14} position={[0, 3, 0]} />
    </group>
  );
}

function GravityScene({ params }: { params: SimulationParams }) {
  return (
    <>
      <color attach="background" args={["#0B0D12"]} />
      <fog attach="fog" args={["#0B0D12", 11, 24]} />
      <ambientLight intensity={0.45} />
      <Stars
        radius={28}
        depth={20}
        count={850}
        factor={2.5}
        saturation={0.2}
        fade
        speed={0.4 * params.timeDilation}
      />

      <SpacetimeGrid
        massScale={params.massScale}
        timeDilation={params.timeDilation}
      />
      <SingularityCore massScale={params.massScale} />

      <OrbitalTrail
        radius={2.35}
        tiltX={0.08}
        tiltZ={0.05}
        speed={1.35}
        color="#F5A623"
        phase={0.4}
        size={0.12}
        {...params}
      />
      <OrbitalTrail
        radius={3.75}
        tiltX={-0.06}
        tiltZ={0.12}
        speed={0.88}
        color="#38BDF8"
        phase={2.2}
        size={0.15}
        {...params}
      />
      <OrbitalTrail
        radius={5.1}
        tiltX={0.05}
        tiltZ={-0.08}
        speed={0.62}
        color="#FF5442"
        phase={4.3}
        size={0.11}
        {...params}
      />

      <OrbitalParticles
        timeDilation={params.timeDilation}
        massScale={params.massScale}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={5.5}
        maxDistance={15}
        maxPolarAngle={Math.PI / 2.05}
        minPolarAngle={0.35}
      />
    </>
  );
}

const DEFAULT_PARAMS: SimulationParams = {
  massScale: 1.0,
  orbitalVelocity: 1.0,
  timeDilation: 1.0,
};

export interface HeroCanvasProps {
  compact?: boolean;
  externalParams?: Partial<SimulationParams>;
  hideControls?: boolean;
}

export default function HeroCanvas({
  compact = false,
  externalParams,
  hideControls = false,
}: HeroCanvasProps) {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [handGestures, setHandGestures] = useState(false);

  const handleGestureUpdate = useCallback((values: GestureControlValues) => {
    setParams({
      massScale: values.massScale,
      orbitalVelocity: values.orbitalVelocity,
      timeDilation: values.timeDilation,
    });
  }, []);

  const effectiveParams: SimulationParams = {
    massScale: externalParams?.massScale ?? params.massScale,
    orbitalVelocity: externalParams?.orbitalVelocity ?? params.orbitalVelocity,
    timeDilation: externalParams?.timeDilation ?? params.timeDilation,
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D12] ${
        compact ? "h-[380px] sm:h-[460px]" : "h-[430px] sm:h-[520px]"
      }`}
    >
      <CanvasErrorBoundary>
        <Canvas
          camera={{ position: [0, 4.9, 9.4], fov: 44 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <GravityScene params={effectiveParams} />
        </Canvas>
      </CanvasErrorBoundary>

      {/* Top-left subtle live telemetry chip */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0D12]/70 px-3 py-1.5 backdrop-blur-md">
        <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
        <span className="text-[11px] font-medium text-slate-200">
          Interactive 3D Spacetime Well
        </span>
      </div>

      {/* Real-time MediaPipe Webcam Hand Gesture Overlay */}
      {!hideControls && (
        <HandGestureTracker
          active={handGestures}
          onUpdate={handleGestureUpdate}
          onClose={() => setHandGestures(false)}
        />
      )}

      {/* Top-right reset & toggle */}
      {!hideControls && (
        <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setParams(DEFAULT_PARAMS)}
            title="Reset parameters"
            aria-label="Reset simulation parameters"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#161A23]/80 text-slate-300 backdrop-blur-md transition hover:border-white/25 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setControlsOpen((o) => !o)}
            aria-expanded={controlsOpen}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-[#161A23]/80 px-3 text-[11px] font-medium text-slate-200 backdrop-blur-md transition hover:border-[#38BDF8]/40 hover:text-white"
          >
            <SlidersHorizontal className="h-3 w-3 text-[#38BDF8]" />
            <span>{controlsOpen ? "Hide" : "Controls"}</span>
          </button>
        </div>
      )}

      {/* Frosted floating control panel */}
      {!hideControls && controlsOpen && (
        <div className="absolute bottom-3.5 left-3.5 right-3.5 rounded-2xl border border-white/10 bg-[#161A23]/80 p-3.5 backdrop-blur-xl sm:left-auto sm:w-72">
          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label htmlFor="mass-scale" className="font-medium text-slate-300">
                  Mass Scale
                </label>
                <span className="font-mono text-[#FF5442]">
                  {params.massScale.toFixed(2)}×
                </span>
              </div>
              <input
                id="mass-scale"
                type="range"
                min="0.3"
                max="1.8"
                step="0.05"
                value={params.massScale}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    massScale: parseFloat(e.target.value),
                  }))
                }
                className="lab-slider slider-coral"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label
                  htmlFor="orbital-velocity"
                  className="font-medium text-slate-300"
                >
                  Orbital Velocity
                </label>
                <span className="font-mono text-[#38BDF8]">
                  {params.orbitalVelocity.toFixed(2)}×
                </span>
              </div>
              <input
                id="orbital-velocity"
                type="range"
                min="0.2"
                max="2.5"
                step="0.05"
                value={params.orbitalVelocity}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    orbitalVelocity: parseFloat(e.target.value),
                  }))
                }
                className="lab-slider"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label
                  htmlFor="time-dilation"
                  className="font-medium text-slate-300"
                >
                  Time Dilation
                </label>
                <span className="font-mono text-[#F5A623]">
                  {params.timeDilation.toFixed(2)}×
                </span>
              </div>
              <input
                id="time-dilation"
                type="range"
                min="0.1"
                max="2.0"
                step="0.05"
                value={params.timeDilation}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    timeDilation: parseFloat(e.target.value),
                  }))
                }
                className="lab-slider slider-amber"
              />
            </div>

            <button
              id="toggle-hand-gestures"
              type="button"
              onClick={() => setHandGestures((prev) => !prev)}
              className={`mt-1 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                handGestures
                  ? "border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#38BDF8]"
                  : "border-white/10 bg-white/5 text-slate-200 hover:border-white/25 hover:bg-white/10"
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
              <span>
                {handGestures
                  ? "Stop Hand Gestures"
                  : "Enable Hand Gestures"}
              </span>
            </button>
            {handGestures && (
              <div className="grid grid-cols-3 gap-1 pt-0.5 text-center text-[9.5px] text-slate-400">
                <span className="rounded-md border border-white/5 bg-[#0B0D12]/60 py-1">
                  <strong className="text-[#FF5442]">Pinch</strong> Mass
                </span>
                <span className="rounded-md border border-white/5 bg-[#0B0D12]/60 py-1">
                  <strong className="text-[#38BDF8]">X</strong> Speed
                </span>
                <span className="rounded-md border border-white/5 bg-[#0B0D12]/60 py-1">
                  <strong className="text-[#F5A623]">Y/Fist</strong> Time
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
