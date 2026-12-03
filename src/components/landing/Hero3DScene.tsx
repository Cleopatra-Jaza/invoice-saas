"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, MeshTransmissionMaterial, Text } from "@react-three/drei";
import type { Group } from "three";

const INDIGO = "#4F46E5";
const VIOLET = "#818CF8";
const EMERALD = "#10B981";
const SLATE = "#0F172A";

function GlassCard({
  position,
  rotation,
  width,
  height,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  width: number;
  height: number;
  color: string;
}) {
  return (
    <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.6}>
      <group position={position} rotation={rotation}>
        <mesh>
          <boxGeometry args={[width, height, 0.08]} />
          <MeshTransmissionMaterial
            transmission={0.9}
            thickness={0.4}
            roughness={0.15}
            chromaticAberration={0.25}
            color={color}
            background={undefined}
          />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[width * 0.82, height * 0.82, 0.02]} />
          <meshBasicMaterial color={color} transparent opacity={0.18} />
        </mesh>
      </group>
    </Float>
  );
}

function RevenueBars() {
  const bars = useMemo(
    () => [
      { x: -0.9, h: 0.7 },
      { x: -0.45, h: 1.05 },
      { x: 0, h: 0.85 },
      { x: 0.45, h: 1.35 },
      { x: 0.9, h: 1.1 },
    ],
    []
  );

  return (
    <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.5}>
      <group position={[0, -0.15, 0]}>
        {bars.map((bar, idx) => (
          <mesh key={idx} position={[bar.x, bar.h / 2 - 0.5, 0]}>
            <boxGeometry args={[0.32, bar.h, 0.32]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? INDIGO : VIOLET}
              metalness={0.35}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function PaidBadge() {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.position.x = Math.sin(t * 0.6) * 1.6;
    group.current.position.y = Math.cos(t * 0.8) * 0.35 + 0.9;
    group.current.rotation.z = Math.sin(t * 0.5) * 0.15;
  });

  return (
    <group ref={group}>
      <mesh>
        <circleGeometry args={[0.42, 48]} />
        <meshStandardMaterial
          color={EMERALD}
          emissive={EMERALD}
          emissiveIntensity={0.6}
          metalness={0.2}
          roughness={0.3}
        />
      </mesh>
      <Text
        position={[0, 0, 0.02]}
        fontSize={0.16}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
      >
        PAID
      </Text>
    </group>
  );
}

function Scene() {
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    pointer.current.x += (state.pointer.x - pointer.current.x) * 0.05;
    pointer.current.y += (state.pointer.y - pointer.current.y) * 0.05;
    state.camera.position.x = pointer.current.x * 0.6;
    state.camera.position.y = pointer.current.y * 0.4;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#FFFFFF" />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} color={VIOLET} />
      <Environment preset="city" />

      <GlassCard
        position={[-1.7, 0.4, -0.4]}
        rotation={[0.1, 0.5, -0.08]}
        width={1.5}
        height={1}
        color={INDIGO}
      />
      <GlassCard
        position={[1.7, 0.1, -0.6]}
        rotation={[-0.1, -0.5, 0.08]}
        width={1.5}
        height={1}
        color={VIOLET}
      />
      <GlassCard
        position={[0, -1.1, 0.4]}
        rotation={[0.2, 0, 0]}
        width={2.2}
        height={0.9}
        color={SLATE}
      />

      <RevenueBars />
      <PaidBadge />
    </>
  );
}

export default function Hero3DScene() {
  return (
    <div className="h-full w-full">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}