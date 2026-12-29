"use client";

import { Component, ReactNode, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

interface LivingRoomSceneProps {
  progressRef: React.MutableRefObject<number>;
  onError?: () => void;
  onReady?: () => void;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; onError?: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-espresso px-6 text-center text-sm text-warm-beige">
          Interactive 3D view unavailable on this device. Use the stage controls
          to explore the transformation.
        </div>
      );
    }
    return this.props.children;
  }
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function rangeProgress(progress: number, start: number, end: number) {
  return clamp01((progress - start) / (end - start));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

const WOOD_PLANK_COLORS = ["#5C3E2B", "#6B4935", "#513524", "#644430"];

function RoomAssembly({
  progressRef,
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const floorPlanksRef = useRef<THREE.Group>(null);
  const wallPanelsRef = useRef<THREE.Group>(null);
  const ceilingSlabRef = useRef<THREE.Group>(null);
  const rugRef = useRef<THREE.Mesh>(null);
  const sofaRef = useRef<THREE.Group>(null);
  const coffeeTableRef = useRef<THREE.Group>(null);
  const tvConsoleRef = useRef<THREE.Group>(null);
  const armchairRef = useRef<THREE.Group>(null);
  const decorRef = useRef<THREE.Group>(null);
  const plantRef = useRef<THREE.Group>(null);
  const curtainsRef = useRef<THREE.Group>(null);
  const lampRef = useRef<THREE.Group>(null);

  const coveLightMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampGlowMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const sunBeamMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const warmSpotRef = useRef<THREE.PointLight>(null);
  const lampLightRef = useRef<THREE.PointLight>(null);
  const covePointRef = useRef<THREE.PointLight>(null);
  const gridHelperRef = useRef<THREE.GridHelper>(null);

  const planks = useMemo(() => {
    const items: { x: number; z: number; color: string }[] = [];
    for (let ix = 0; ix < 10; ix++) {
      for (let iz = 0; iz < 5; iz++) {
        items.push({
          x: -3.6 + ix * 0.8,
          z: -2.4 + iz * 1.2 + (ix % 2 === 0 ? 0.15 : -0.15),
          color: WOOD_PLANK_COLORS[(ix + iz) % WOOD_PLANK_COLORS.length],
        });
      }
    }
    return items;
  }, []);

  const flutes = useMemo(() => {
    return Array.from({ length: 26 }, (_, i) => -3.55 + i * 0.14);
  }, []);

  useFrame((state, delta) => {
    const p = progressRef.current;

    // Smooth camera choreography from architectural overview to intimate interior framing
    const camPhase = easeOutCubic(clamp01(p * 1.05));
    const targetX = THREE.MathUtils.lerp(4.9, 2.75, camPhase);
    const targetY = THREE.MathUtils.lerp(4.1, 2.05, camPhase);
    const targetZ = THREE.MathUtils.lerp(6.4, 4.95, camPhase);

    // Subtle gentle pointer float
    const mx = state.pointer.x * 0.18;
    const my = state.pointer.y * 0.1;

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetX + mx,
      Math.min(1, delta * 4.5)
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetY + my,
      Math.min(1, delta * 4.5)
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetZ,
      Math.min(1, delta * 4.5)
    );
    state.camera.lookAt(
      THREE.MathUtils.lerp(0, -0.35, camPhase),
      THREE.MathUtils.lerp(0.95, 1.15, camPhase),
      THREE.MathUtils.lerp(0, -0.45, camPhase)
    );

    // Stage 1 -> 2: Grid fades as hardwood flooring & wall finishes arrive (0.16 - 0.42)
    const finishT = easeOutCubic(rangeProgress(p, 0.16, 0.42));
    if (gridHelperRef.current) {
      const mat = gridHelperRef.current.material as THREE.Material;
      if ("opacity" in mat) {
        mat.transparent = true;
        mat.opacity = Math.max(0.06, 0.65 * (1 - finishT));
      }
    }

    if (floorPlanksRef.current) {
      floorPlanksRef.current.visible = finishT > 0.01;
      floorPlanksRef.current.position.y = THREE.MathUtils.lerp(-0.18, 0.02, finishT);
      floorPlanksRef.current.scale.y = Math.max(0.001, finishT);
    }

    if (wallPanelsRef.current) {
      const panelT = easeOutCubic(rangeProgress(p, 0.22, 0.46));
      wallPanelsRef.current.visible = panelT > 0.01;
      wallPanelsRef.current.scale.y = Math.max(0.001, panelT);
      wallPanelsRef.current.position.y = THREE.MathUtils.lerp(-0.4, 0, panelT);
    }

    if (ceilingSlabRef.current) {
      const ceilT = easeOutCubic(rangeProgress(p, 0.25, 0.48));
      ceilingSlabRef.current.visible = ceilT > 0.01;
      ceilingSlabRef.current.position.y = THREE.MathUtils.lerp(4.4, 3.25, ceilT);
    }

    // Stage 3: Furniture & Joinery (0.40 - 0.68)
    const rugT = easeOutCubic(rangeProgress(p, 0.39, 0.54));
    if (rugRef.current) {
      rugRef.current.visible = rugT > 0.01;
      rugRef.current.scale.set(
        Math.max(0.01, rugT),
        1,
        Math.max(0.01, rugT)
      );
    }

    const sofaT = easeOutCubic(rangeProgress(p, 0.43, 0.60));
    if (sofaRef.current) {
      sofaRef.current.visible = sofaT > 0.01;
      sofaRef.current.position.y = THREE.MathUtils.lerp(0.65, 0, sofaT);
      sofaRef.current.scale.setScalar(0.88 + 0.12 * sofaT);
    }

    const tableT = easeOutCubic(rangeProgress(p, 0.48, 0.63));
    if (coffeeTableRef.current) {
      coffeeTableRef.current.visible = tableT > 0.01;
      coffeeTableRef.current.position.y = THREE.MathUtils.lerp(0.55, 0, tableT);
      coffeeTableRef.current.scale.setScalar(0.85 + 0.15 * tableT);
    }

    const consoleT = easeOutCubic(rangeProgress(p, 0.45, 0.62));
    if (tvConsoleRef.current) {
      tvConsoleRef.current.visible = consoleT > 0.01;
      tvConsoleRef.current.position.z = THREE.MathUtils.lerp(-3.15, -2.78, consoleT);
      tvConsoleRef.current.scale.set(1, Math.max(0.01, consoleT), 1);
    }

    const chairT = easeOutCubic(rangeProgress(p, 0.53, 0.68));
    if (armchairRef.current) {
      armchairRef.current.visible = chairT > 0.01;
      armchairRef.current.position.y = THREE.MathUtils.lerp(0.6, 0, chairT);
      armchairRef.current.scale.setScalar(0.86 + 0.14 * chairT);
    }

    // Stage 4: Decorative Elements, Artwork, Drapery & Botanicals (0.64 - 0.85)
    const decorT = easeOutCubic(rangeProgress(p, 0.64, 0.82));
    if (decorRef.current) {
      decorRef.current.visible = decorT > 0.01;
      decorRef.current.position.y = THREE.MathUtils.lerp(0.35, 0, decorT);
    }

    const plantT = easeOutCubic(rangeProgress(p, 0.68, 0.85));
    if (plantRef.current) {
      plantRef.current.visible = plantT > 0.01;
      plantRef.current.scale.setScalar(Math.max(0.01, plantT));
    }

    const curtainT = easeOutCubic(rangeProgress(p, 0.66, 0.84));
    if (curtainsRef.current) {
      curtainsRef.current.visible = curtainT > 0.01;
      curtainsRef.current.scale.y = Math.max(0.01, curtainT);
    }

    const lampT = easeOutCubic(rangeProgress(p, 0.72, 0.87));
    if (lampRef.current) {
      lampRef.current.visible = lampT > 0.01;
      lampRef.current.scale.y = Math.max(0.01, lampT);
    }

    // Stage 5: Warm Architectural Lighting & Luxury Ambience (0.80 - 1.00)
    const lightT = easeOutCubic(rangeProgress(p, 0.78, 0.98));
    if (coveLightMatRef.current) {
      coveLightMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.05, 2.4, lightT);
    }
    if (lampGlowMatRef.current) {
      lampGlowMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.05, 2.8, lightT);
    }
    if (sunBeamMatRef.current) {
      sunBeamMatRef.current.opacity = THREE.MathUtils.lerp(0.0, 0.14, lightT);
    }
    if (warmSpotRef.current) {
      warmSpotRef.current.intensity = THREE.MathUtils.lerp(0.2, 5.5, lightT);
    }
    if (lampLightRef.current) {
      lampLightRef.current.intensity = THREE.MathUtils.lerp(0.0, 4.2, lightT);
    }
    if (covePointRef.current) {
      covePointRef.current.intensity = THREE.MathUtils.lerp(0.0, 3.6, lightT);
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.85, 0]}>
      {/* Base Architectural Concrete Slab */}
      <mesh receiveShadow position={[0, -0.08, 0]}>
        <boxGeometry args={[8.4, 0.16, 6.4]} />
        <meshStandardMaterial color="#CFC9BE" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Architectural Blueprint Grid (fades as flooring enters) */}
      <gridHelper
        ref={gridHelperRef}
        args={[8.2, 20, "#6B4935", "#9B8E7E"]}
        position={[0, 0.005, 0]}
      />

      {/* Structural Back Wall (Limewash Warm Ivory) */}
      <mesh receiveShadow castShadow position={[0, 1.65, -3.1]}>
        <boxGeometry args={[8.4, 3.3, 0.2]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>

      {/* Structural Left Wall with Deep Window Frame Opening */}
      <group position={[-4.1, 0, 0]}>
        {/* Lower sill wall */}
        <mesh receiveShadow castShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[0.2, 0.7, 6.2]} />
          <meshStandardMaterial color="#E6DFD2" roughness={0.9} />
        </mesh>
        {/* Upper header */}
        <mesh receiveShadow castShadow position={[0, 3.0, 0]}>
          <boxGeometry args={[0.2, 0.6, 6.2]} />
          <meshStandardMaterial color="#E6DFD2" roughness={0.9} />
        </mesh>
        {/* Rear pier */}
        <mesh receiveShadow castShadow position={[0, 1.7, -2.35]}>
          <boxGeometry args={[0.2, 2.0, 1.5]} />
          <meshStandardMaterial color="#E6DFD2" roughness={0.9} />
        </mesh>
        {/* Front pier */}
        <mesh receiveShadow castShadow position={[0, 1.7, 2.35]}>
          <boxGeometry args={[0.2, 2.0, 1.5]} />
          <meshStandardMaterial color="#E6DFD2" roughness={0.9} />
        </mesh>
        {/* Charcoal architectural window mullions */}
        <mesh position={[0.02, 1.7, 0]}>
          <boxGeometry args={[0.08, 2.0, 0.06]} />
          <meshStandardMaterial color="#24231F" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0.02, 1.7, -1.58]}>
          <boxGeometry args={[0.08, 2.0, 0.06]} />
          <meshStandardMaterial color="#24231F" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0.02, 1.7, 1.58]}>
          <boxGeometry args={[0.08, 2.0, 0.06]} />
          <meshStandardMaterial color="#24231F" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Subtle Glass Pane */}
        <mesh position={[0, 1.7, 0]}>
          <boxGeometry args={[0.02, 2.0, 3.16]} />
          <meshPhysicalMaterial
            color="#FFFDF8"
            transparent
            opacity={0.18}
            roughness={0.1}
            transmission={0.6}
          />
        </mesh>
      </group>

      {/* STAGE 2: Walnut Hardwood Planks */}
      <group ref={floorPlanksRef} visible={false}>
        {planks.map((plank, idx) => (
          <mesh
            key={idx}
            receiveShadow
            position={[plank.x, 0, plank.z]}
          >
            <boxGeometry args={[0.78, 0.03, 1.18]} />
            <meshStandardMaterial
              color={plank.color}
              roughness={0.55}
              metalness={0.05}
            />
          </mesh>
        ))}
      </group>

      {/* STAGE 2: Fluted Walnut Wall Panelling & Travertine Feature Hearth */}
      <group ref={wallPanelsRef} visible={false}>
        {/* Fluted timber slats on left portion of back wall */}
        {flutes.map((x, idx) => (
          <mesh key={idx} castShadow receiveShadow position={[x, 1.65, -2.96]}>
            <boxGeometry args={[0.075, 3.15, 0.07]} />
            <meshStandardMaterial color="#6B4935" roughness={0.55} metalness={0.06} />
          </mesh>
        ))}

        {/* Bookmatched Travertine Feature Slab on center-right back wall */}
        <mesh castShadow receiveShadow position={[1.35, 1.65, -2.94]}>
          <boxGeometry args={[2.5, 3.15, 0.1]} />
          <meshStandardMaterial color="#DDD2C0" roughness={0.62} metalness={0.03} />
        </mesh>

        {/* Muted Gold Inlay Trim flanking travertine */}
        <mesh position={[0.08, 1.65, -2.91]}>
          <boxGeometry args={[0.025, 3.15, 0.05]} />
          <meshStandardMaterial color="#B69A69" roughness={0.28} metalness={0.82} />
        </mesh>
        <mesh position={[2.62, 1.65, -2.91]}>
          <boxGeometry args={[0.025, 3.15, 0.05]} />
          <meshStandardMaterial color="#B69A69" roughness={0.28} metalness={0.82} />
        </mesh>

        {/* Baseboard skirting */}
        <mesh receiveShadow position={[0, 0.08, -2.95]}>
          <boxGeometry args={[8.1, 0.14, 0.06]} />
          <meshStandardMaterial color="#24231F" roughness={0.5} />
        </mesh>
      </group>

      {/* STAGE 2/5: Architectural Perimeter False Ceiling Soffit with Cove Glow */}
      <group ref={ceilingSlabRef} visible={false} position={[0, 3.25, 0]}>
        {/* Rear architectural ceiling soffit framing the back wall without blocking camera view */}
        <mesh castShadow receiveShadow position={[0, 0.1, -2.55]}>
          <boxGeometry args={[8.4, 0.16, 1.1]} />
          <meshStandardMaterial color="#F2EDE4" roughness={0.88} />
        </mesh>
        {/* Window-side architectural soffit */}
        <mesh castShadow receiveShadow position={[-3.55, 0.1, 0.2]}>
          <boxGeometry args={[1.3, 0.16, 5.2]} />
          <meshStandardMaterial color="#F2EDE4" roughness={0.88} />
        </mesh>
        {/* Dropped architectural cove lip */}
        <mesh castShadow position={[0.45, -0.02, -2.28]}>
          <boxGeometry args={[6.9, 0.08, 0.52]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.85} />
        </mesh>
        {/* Linear Cove LED Strip */}
        <mesh position={[0.45, 0.01, -2.56]}>
          <boxGeometry args={[6.6, 0.035, 0.06]} />
          <meshStandardMaterial
            ref={coveLightMatRef}
            color="#FFF4DC"
            emissive="#FFCF86"
            emissiveIntensity={0.05}
          />
        </mesh>
      </group>

      {/* STAGE 3: Woven Wool Area Rug */}
      <mesh
        ref={rugRef}
        visible={false}
        receiveShadow
        position={[0.1, 0.038, 0.15]}
      >
        <boxGeometry args={[4.4, 0.025, 3.2]} />
        <meshStandardMaterial color="#E5DEC9" roughness={0.95} />
      </mesh>

      {/* STAGE 3: Luxury Modular Bouclé Sofa */}
      <group ref={sofaRef} visible={false} position={[-0.25, 0, 0.95]}>
        {/* Walnut plinth base */}
        <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
          <boxGeometry args={[2.9, 0.12, 1.05]} />
          <meshStandardMaterial color="#4A3123" roughness={0.5} />
        </mesh>
        {/* Seat cushions (3 modular bays) */}
        {[-0.92, 0, 0.92].map((cx, i) => (
          <mesh key={i} castShadow receiveShadow position={[cx, 0.3, 0.03]}>
            <boxGeometry args={[0.9, 0.22, 0.96]} />
            <meshStandardMaterial color="#EFEAE0" roughness={0.92} />
          </mesh>
        ))}
        {/* Backrest */}
        <mesh castShadow receiveShadow position={[0, 0.56, 0.4]}>
          <boxGeometry args={[2.92, 0.52, 0.22]} />
          <meshStandardMaterial color="#EAE3D5" roughness={0.92} />
        </mesh>
        {/* Armrests */}
        <mesh castShadow receiveShadow position={[-1.36, 0.44, 0]}>
          <boxGeometry args={[0.2, 0.42, 1.02]} />
          <meshStandardMaterial color="#EAE3D5" roughness={0.92} />
        </mesh>
        <mesh castShadow receiveShadow position={[1.36, 0.44, 0]}>
          <boxGeometry args={[0.2, 0.42, 1.02]} />
          <meshStandardMaterial color="#EAE3D5" roughness={0.92} />
        </mesh>
        {/* Chaise extension */}
        <mesh castShadow receiveShadow position={[-0.92, 0.28, -0.78]}>
          <boxGeometry args={[0.92, 0.22, 0.78]} />
          <meshStandardMaterial color="#EFEAE0" roughness={0.92} />
        </mesh>
        <mesh castShadow receiveShadow position={[-0.92, 0.12, -0.78]}>
          <boxGeometry args={[0.92, 0.12, 0.78]} />
          <meshStandardMaterial color="#4A3123" roughness={0.5} />
        </mesh>
      </group>

      {/* STAGE 3: Sculptural Travertine Coffee Table */}
      <group ref={coffeeTableRef} visible={false} position={[0.45, 0, -0.35]}>
        {/* Main Oval/Rounded Slab */}
        <mesh castShadow receiveShadow position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.08, 36]} />
          <meshStandardMaterial color="#DDD2C0" roughness={0.58} />
        </mesh>
        {/* Fluted stone cylindrical plinth */}
        <mesh castShadow receiveShadow position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.28, 0.32, 0.3, 28]} />
          <meshStandardMaterial color="#C8B9A3" roughness={0.65} />
        </mesh>
        {/* Nesting lower walnut table */}
        <mesh castShadow receiveShadow position={[0.68, 0.24, 0.22]}>
          <cylinderGeometry args={[0.42, 0.42, 0.06, 32]} />
          <meshStandardMaterial color="#6B4935" roughness={0.48} />
        </mesh>
        <mesh castShadow position={[0.68, 0.11, 0.22]}>
          <cylinderGeometry args={[0.14, 0.16, 0.22, 24]} />
          <meshStandardMaterial color="#24231F" roughness={0.45} metalness={0.5} />
        </mesh>
      </group>

      {/* STAGE 3: Floating Walnut TV Console & Architectural Screen */}
      <group ref={tvConsoleRef} visible={false} position={[1.35, 0, -2.78]}>
        {/* Floating Walnut Credenza */}
        <mesh castShadow receiveShadow position={[0, 0.42, 0.18]}>
          <boxGeometry args={[2.35, 0.34, 0.46]} />
          <meshStandardMaterial color="#5A3B28" roughness={0.48} />
        </mesh>
        {/* Brass drawer reveal line */}
        <mesh position={[0, 0.42, 0.415]}>
          <boxGeometry args={[2.32, 0.015, 0.01]} />
          <meshStandardMaterial color="#B69A69" roughness={0.25} metalness={0.85} />
        </mesh>
        {/* Matte Framed Display Screen */}
        <mesh castShadow position={[0, 1.48, -0.06]}>
          <boxGeometry args={[1.68, 0.96, 0.045]} />
          <meshStandardMaterial color="#1D1C19" roughness={0.22} metalness={0.3} />
        </mesh>
        {/* Subtle brass bezel */}
        <mesh position={[0, 1.48, -0.08]}>
          <boxGeometry args={[1.72, 1.0, 0.02]} />
          <meshStandardMaterial color="#B69A69" roughness={0.3} metalness={0.78} />
        </mesh>
      </group>

      {/* STAGE 3: Cognac Leather / Velvet Accent Armchair */}
      <group
        ref={armchairRef}
        visible={false}
        position={[2.15, 0, 0.35]}
        rotation={[0, -0.75, 0]}
      >
        <mesh castShadow receiveShadow position={[0, 0.24, 0]}>
          <boxGeometry args={[0.82, 0.18, 0.78]} />
          <meshStandardMaterial color="#7C563E" roughness={0.75} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.5, 0.3]}>
          <boxGeometry args={[0.82, 0.48, 0.18]} />
          <meshStandardMaterial color="#7C563E" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[-0.35, 0.12, -0.32]}>
          <cylinderGeometry args={[0.025, 0.02, 0.24, 12]} />
          <meshStandardMaterial color="#24231F" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[0.35, 0.12, -0.32]}>
          <cylinderGeometry args={[0.025, 0.02, 0.24, 12]} />
          <meshStandardMaterial color="#24231F" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[-0.35, 0.12, 0.32]}>
          <cylinderGeometry args={[0.025, 0.02, 0.24, 12]} />
          <meshStandardMaterial color="#24231F" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[0.35, 0.12, 0.32]}>
          <cylinderGeometry args={[0.025, 0.02, 0.24, 12]} />
          <meshStandardMaterial color="#24231F" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>

      {/* STAGE 4: Decorative Elements (Artwork, Cushions, Ceramic Vessels, Art Books) */}
      <group ref={decorRef} visible={false}>
        {/* Framed Gallery Artwork on Left Fluted Wall */}
        <group position={[-1.75, 1.78, -2.88]}>
          <mesh castShadow>
            <boxGeometry args={[1.35, 1.65, 0.05]} />
            <meshStandardMaterial color="#3E2618" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[1.22, 1.52, 0.02]} />
            <meshStandardMaterial color="#F4F0E8" roughness={0.9} />
          </mesh>
          <mesh position={[-0.12, 0.12, 0.045]}>
            <cylinderGeometry args={[0.32, 0.32, 0.015, 32]} />
            <meshStandardMaterial color="#B69A69" roughness={0.65} />
          </mesh>
          <mesh position={[0.16, -0.22, 0.045]}>
            <boxGeometry args={[0.42, 0.54, 0.015]} />
            <meshStandardMaterial color="#6B4935" roughness={0.8} />
          </mesh>
        </group>

        {/* Accent Throw Pillows on Sofa */}
        <mesh
          castShadow
          position={[-1.08, 0.56, 1.15]}
          rotation={[0.22, 0.35, 0.12]}
        >
          <boxGeometry args={[0.36, 0.36, 0.14]} />
          <meshStandardMaterial color="#B69A69" roughness={0.85} />
        </mesh>
        <mesh
          castShadow
          position={[0.82, 0.55, 1.16]}
          rotation={[0.2, -0.3, -0.1]}
        >
          <boxGeometry args={[0.38, 0.38, 0.14]} />
          <meshStandardMaterial color="#6B4935" roughness={0.85} />
        </mesh>

        {/* Coffee Table Ceramic Bowl & Books */}
        <mesh castShadow position={[0.32, 0.43, -0.35]}>
          <cylinderGeometry args={[0.14, 0.09, 0.12, 24]} />
          <meshStandardMaterial color="#24231F" roughness={0.35} />
        </mesh>
        <mesh castShadow position={[0.62, 0.41, -0.42]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[0.3, 0.045, 0.22]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[0.62, 0.45, -0.42]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[0.26, 0.035, 0.19]} />
          <meshStandardMaterial color="#6B4935" roughness={0.7} />
        </mesh>

        {/* Credenza Sculptural Vase */}
        <mesh castShadow position={[0.55, 0.72, -2.6]}>
          <cylinderGeometry args={[0.07, 0.12, 0.26, 20]} />
          <meshStandardMaterial color="#E5DDD0" roughness={0.65} />
        </mesh>
      </group>

      {/* STAGE 4: Indoor Botanical Olive Planter */}
      <group ref={plantRef} visible={false} position={[-3.25, 0, -2.25]}>
        <mesh castShadow receiveShadow position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.26, 0.2, 0.56, 24]} />
          <meshStandardMaterial color="#C8B9A3" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.035, 0.055, 1.15, 12]} />
          <meshStandardMaterial color="#4A3123" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[-0.14, 1.48, 0.06]}>
          <sphereGeometry args={[0.28, 16, 16]} />
          <meshStandardMaterial color="#556247" roughness={0.88} />
        </mesh>
        <mesh castShadow position={[0.16, 1.62, -0.05]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color="#667354" roughness={0.88} />
        </mesh>
        <mesh castShadow position={[0.02, 1.78, 0.1]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#49563C" roughness={0.88} />
        </mesh>
      </group>

      {/* STAGE 4: Floor-to-Ceiling Sheer Linen Drapery */}
      <group ref={curtainsRef} visible={false} position={[-3.82, 0, 0]}>
        {[-1.42, -1.24, -1.06, 1.06, 1.24, 1.42].map((zPos, i) => (
          <mesh key={i} castShadow receiveShadow position={[0, 1.56, zPos]}>
            <cylinderGeometry args={[0.085, 0.095, 3.06, 14]} />
            <meshStandardMaterial color="#EFEAE0" roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* STAGE 4/5: Brushed Brass Sculptural Floor Lamp */}
      <group ref={lampRef} visible={false} position={[-2.15, 0, 0.85]}>
        <mesh castShadow position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.06, 24]} />
          <meshStandardMaterial color="#24231F" roughness={0.4} />
        </mesh>
        <mesh castShadow position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.9, 12]} />
          <meshStandardMaterial color="#B69A69" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh castShadow position={[0.18, 1.88, -0.08]}>
          <cylinderGeometry args={[0.18, 0.26, 0.28, 24]} />
          <meshStandardMaterial
            ref={lampGlowMatRef}
            color="#FAF4E8"
            emissive="#FFCF82"
            emissiveIntensity={0.05}
            roughness={0.7}
          />
        </mesh>
      </group>

      {/* STAGE 5: Atmospheric Sunlight Shaft & Warm Interior Lighting */}
      <mesh
        position={[-1.4, 1.35, -0.2]}
        rotation={[0, 0, -0.52]}
      >
        <coneGeometry args={[1.9, 5.2, 24, 1, true]} />
        <meshBasicMaterial
          ref={sunBeamMatRef}
          color="#FFF3DA"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Ambient, Hemisphere & Architectural Lights */}
      <ambientLight intensity={0.55} color="#FAF6EE" />
      <hemisphereLight args={["#FAF6EE", "#4A3123", 0.45]} />
      <directionalLight
        castShadow
        position={[-7.5, 5.8, 3.2]}
        intensity={2.2}
        color="#FFF2DC"
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
        shadow-radius={3}
      />
      <pointLight
        ref={warmSpotRef}
        position={[1.2, 2.75, -1.6]}
        intensity={0.2}
        distance={8}
        color="#FFD89E"
      />
      <pointLight
        ref={lampLightRef}
        position={[-1.95, 1.75, 0.78]}
        intensity={0.0}
        distance={6}
        color="#FFCA7A"
      />
      <pointLight
        ref={covePointRef}
        position={[0, 3.05, -2.1]}
        intensity={0.0}
        distance={7}
        color="#FFE0AD"
      />

      <Environment resolution={256} frames={1} environmentIntensity={0.42}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFF3DF"
          position={[-6, 3.5, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#FAF6EE"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#B69A69"
          position={[4, 2, 4]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[6, 3, 1]}
        />
      </Environment>
    </group>
  );
}

export function LivingRoomScene({
  progressRef,
  onError,
  onReady,
}: LivingRoomSceneProps) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);

  return (
    <WebGLErrorBoundary onError={onError}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [4.9, 4.1, 6.4], fov: 38, near: 0.1, far: 50 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            onError?.();
          });
        }}
        className="h-full w-full"
      >
        <color attach="background" args={["#302820"]} />
        <fog attach="fog" args={["#302820", 11, 24]} />
        <Suspense fallback={null}>
          <RoomAssembly progressRef={progressRef} />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
