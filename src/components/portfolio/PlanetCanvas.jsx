"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Preload } from "@react-three/drei";
import * as THREE from "three";

// CanvasLoader — inline fallback (assets/3d_model/Loader.jsx alternativi)
function Loader() {
  return (
    <div
      style={{
        color: "rgba(255,255,255,0.7)",
        fontSize: 12,
        letterSpacing: "0.08em",
        fontFamily: "HelveticaNeue Light, sans-serif",
      }}
    >
      Yüklənir…
    </div>
  );
}

function PlanetModel({ progress, isMobile, reducedMotion }) {
  const groupRef = useRef(null);
  const planetRef = useRef(null);
  const cloudsRef = useRef(null);
  const gltf = useGLTF("/planet/scene.gltf");

  // Clone scene to allow independent refs
  // Extract Planet and Clouds meshes
  // Scene graph: root -> Planet_2, Clouds_1 etc. We'll traverse.
  // We attach whole scene to groupRef and search children.

  // On mount, find meshes
  // Use refs to store found meshes for rotation
  // We do traversal in useFrame lazily or on first render
  const initialized = useRef(false);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Lazy init refs
    if (!initialized.current) {
      groupRef.current.traverse((child) => {
        if (child.isMesh) {
          const name = child.name || "";
          if (name.includes("Planet") || name.includes("Object_6")) {
            planetRef.current = child;
          }
          if (name.includes("Clouds") || name.includes("Object_4")) {
            cloudsRef.current = child;
          }
        }
      });
      // Fallback: if not found by name, use first two meshes
      if (!planetRef.current || !cloudsRef.current) {
        const meshes = [];
        groupRef.current.traverse((c) => c.isMesh && meshes.push(c));
        if (meshes.length >= 2) {
          if (!planetRef.current) planetRef.current = meshes[0];
          if (!cloudsRef.current) cloudsRef.current = meshes[1];
        } else if (meshes.length === 1) {
          if (!planetRef.current) planetRef.current = meshes[0];
        }
      }
      initialized.current = true;
    }

    // Scroll-driven rotation — Rev.1: tam 360° (2π) + 0.6s easing
    // progress is MotionValue (0→1) — we read .get() if is motion value, else number
    let p = 0;
    if (progress && typeof progress.get === "function") p = progress.get();
    else if (typeof progress === "number") p = progress;
    else p = 0;

    // Reduced motion: only 30% range
    const fullRange = reducedMotion ? Math.PI * 0.6 : Math.PI * 2;
    const targetY = p * fullRange;

    // Smooth lerp — 0.045 gives ~0.6s settle with spring pre-smoothing
    // Also apply spring already via useSpring outside, so lerp is second layer
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetY,
      reducedMotion ? 0.06 : 0.045
    );

    // Clouds parallax — slightly faster
    if (cloudsRef.current) {
      // We rotate clouds relative to group: add offset
      // Instead of rotating cloudsRef directly (which is child of group),
      // we apply extra delta to clouds mesh itself
      const cloudExtra = reducedMotion ? 0 : 0.00012;
      cloudsRef.current.rotation.y += cloudExtra;
      // Also tie to progress: clouds a bit ahead
      // Lerp clouds to targetY * 1.08
      const cloudTarget = targetY * 1.08;
      // Blend: keep group rotation, clouds extra is additive — so we lerp a secondary offset
      // Simpler: rotate clouds mesh itself slightly
      // If clouds is child of group, its world Y = group Y + local Y
      // So we lerp local y to small offset
      const desiredLocal = (cloudTarget - targetY) * 0.18;
      cloudsRef.current.rotation.y = THREE.MathUtils.lerp(
        cloudsRef.current.rotation.y,
        cloudsRef.current.rotation.y * 0.98 + desiredLocal * 0.02 + cloudExtra,
        0.04
      );
    }

    // Floating — only desktop/tablet, not mobile, not reducedMotion
    if (!isMobile && !reducedMotion) {
      const t = state.clock.elapsedTime;
      groupRef.current.position.y = Math.sin(t * 0.22) * 0.06;
      // subtle tilt wobble
      groupRef.current.rotation.z = Math.sin(t * 0.12) * 0.015;
      groupRef.current.rotation.x = Math.sin(t * 0.16) * 0.008;
    } else {
      // keep centered
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        0,
        0.05
      );
    }
  });

  // Scale: planet is hero — fix: önceki 2.35 kameraya göre çok büyük, kırpılma yapıyordu
  // Yeni: 1.65 desktop / 1.35 mobil + kamera geri çekildi → planet tam görünür
  return (
    <group ref={groupRef} scale={isMobile ? 1.35 : 1.65} position={[0, 0, 0]}>
      <primitive object={gltf.scene} />
    </group>
  );
}

useGLTF.preload("/planet/scene.gltf");

export default function PlanetCanvas({ progress, isMobile = false }) {
  // Detect reduced motion
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div className="planet-canvas-wrap">
      <Canvas
        shadows={false}
        dpr={isMobile ? [1, 1.4] : [1, 1.6]}
        gl={{
          antialias: true,
          alpha: true,
        }}
        camera={{
          fov: isMobile ? 44 : 42,
          near: 0.1,
          far: 100,
          position: [0, 0.35, isMobile ? 5.0 : 5.2],
        }}
        style={{ background: "transparent" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            console.warn("WebGL context lost");
          });
        }}
      >
        {/* Lights — Rev.1 minimal, not dominant */}
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 2, 5]} intensity={1.5} color="#fff8f0" />
        <pointLight position={[-3, -2, -4]} intensity={0.5} color="#8fb8ff" />
        {/* Slight rim */}
        <pointLight position={[2, 3, -2]} intensity={0.35} color="#ffb88a" />

        <PlanetModel
          progress={progress}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
        <Preload all />
      </Canvas>
    </div>
  );
}
