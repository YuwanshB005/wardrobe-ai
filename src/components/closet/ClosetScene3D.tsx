"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, CameraControls, ContactShadows } from "@react-three/drei";
import { useRef, useEffect, Suspense } from "react";
import * as THREE from "three";

// The premium glass material — lazily initialized to avoid SSR crashes
let _glassMaterial: THREE.MeshPhysicalMaterial | null = null;
function getGlassMaterial() {
  if (!_glassMaterial) {
    _glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.1,
      transmission: 0.9,
      ior: 1.5,
      thickness: 2,
      transparent: true,
      opacity: 1,
    });
  }
  return _glassMaterial;
}

interface ClosetScene3DProps {
  selectedCategory: string;
  modelType?: 'male' | 'female' | 'wardrobe' | 'pedestal' | 'stylist' | 'profile';
}

function Mannequin() {
  return (
    <group position={[-3, -2, 0]}>
      {/* Head */}
      <mesh material={getGlassMaterial()} position={[0, 4.5, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
      </mesh>
      {/* Neck */}
      <mesh material={getGlassMaterial()} position={[0, 3.8, 0]}>
        <cylinderGeometry args={[0.2, 0.25, 0.6, 32]} />
      </mesh>
      {/* Torso */}
      <mesh material={getGlassMaterial()} position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.9, 0.7, 2.2, 32]} />
      </mesh>
      {/* Hips */}
      <mesh material={getGlassMaterial()} position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.8, 32, 32]} />
      </mesh>
      {/* Left Leg */}
      <mesh material={getGlassMaterial()} position={[-0.4, -0.3, 0]}>
        <cylinderGeometry args={[0.3, 0.2, 2.4, 32]} />
      </mesh>
      {/* Right Leg */}
      <mesh material={getGlassMaterial()} position={[0.4, -0.3, 0]}>
        <cylinderGeometry args={[0.3, 0.2, 2.4, 32]} />
      </mesh>
      {/* Left Foot */}
      <mesh material={getGlassMaterial()} position={[-0.4, -1.6, 0.2]}>
        <boxGeometry args={[0.3, 0.2, 0.6]} />
      </mesh>
      {/* Right Foot */}
      <mesh material={getGlassMaterial()} position={[0.4, -1.6, 0.2]}>
        <boxGeometry args={[0.3, 0.2, 0.6]} />
      </mesh>
      {/* Left Arm */}
      <mesh material={getGlassMaterial()} position={[-1.2, 2.2, 0]} rotation={[0, 0, 0.2]}>
        <cylinderGeometry args={[0.2, 0.15, 2, 32]} />
      </mesh>
      {/* Right Arm */}
      <mesh material={getGlassMaterial()} position={[1.2, 2.2, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.2, 0.15, 2, 32]} />
      </mesh>
    </group>
  );
}

function FemaleMannequin() {
  return (
    <group position={[-3, -2, 0]}>
      <mesh material={getGlassMaterial()} position={[0, 4.3, 0]}><sphereGeometry args={[0.45, 32, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0, 3.7, 0]}><cylinderGeometry args={[0.18, 0.22, 0.6, 32]} /></mesh>
      {/* Torso - reduced bottom radius from 0.6 to 0.45 for a slimmer stomach */}
      <mesh material={getGlassMaterial()} position={[0, 2.5, 0]}><cylinderGeometry args={[0.75, 0.45, 2.0, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0, 1.2, 0]}><sphereGeometry args={[0.85, 32, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[-0.35, -0.2, 0]}><cylinderGeometry args={[0.35, 0.2, 2.4, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0.35, -0.2, 0]}><cylinderGeometry args={[0.35, 0.2, 2.4, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[-0.35, -1.5, 0.2]}><boxGeometry args={[0.25, 0.2, 0.5]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0.35, -1.5, 0.2]}><boxGeometry args={[0.25, 0.2, 0.5]} /></mesh>
      <mesh material={getGlassMaterial()} position={[-1.0, 2.2, 0]} rotation={[0, 0, 0.15]}><cylinderGeometry args={[0.18, 0.12, 2, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[1.0, 2.2, 0]} rotation={[0, 0, -0.15]}><cylinderGeometry args={[0.18, 0.12, 2, 32]} /></mesh>
    </group>
  );
}

function GlassWardrobe() {
  return (
    <group position={[-3, -1, 0]}>
      {/* Outer Frame */}
      <mesh material={getGlassMaterial()} position={[-2, 1, 0]}><boxGeometry args={[0.1, 6, 2]} /></mesh>
      <mesh material={getGlassMaterial()} position={[2, 1, 0]}><boxGeometry args={[0.1, 6, 2]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0, 4, 0]}><boxGeometry args={[4.1, 0.1, 2]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0, -2, 0]}><boxGeometry args={[4.1, 0.1, 2]} /></mesh>
      
      {/* Divider */}
      <mesh material={getGlassMaterial()} position={[0, 1, 0]}><boxGeometry args={[0.1, 6, 1.8]} /></mesh>
      
      {/* Shelves on Right */}
      <mesh material={getGlassMaterial()} position={[1, 1, 0]}><boxGeometry args={[1.9, 0.05, 1.8]} /></mesh>
      <mesh material={getGlassMaterial()} position={[1, -0.5, 0]}><boxGeometry args={[1.9, 0.05, 1.8]} /></mesh>
      <mesh material={getGlassMaterial()} position={[1, 2.5, 0]}><boxGeometry args={[1.9, 0.05, 1.8]} /></mesh>
      
      {/* Clothing Rail on Left */}
      <mesh material={getGlassMaterial()} position={[-1, 3.5, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.9, 16]} /></mesh>
      
      {/* Abstract Hangers */}
      {[-1.5, -1, -0.5].map((x, i) => (
        <group key={i} position={[x, 3.1, 0]}>
          <mesh material={getGlassMaterial()} position={[0, 0, 0]}><boxGeometry args={[1.2, 0.05, 0.05]} /></mesh>
          <mesh material={getGlassMaterial()} position={[-0.3, 0.3, 0]} rotation={[0, 0, -0.8]}><boxGeometry args={[0.8, 0.05, 0.05]} /></mesh>
          <mesh material={getGlassMaterial()} position={[0.3, 0.3, 0]} rotation={[0, 0, 0.8]}><boxGeometry args={[0.8, 0.05, 0.05]} /></mesh>
          <mesh material={getGlassMaterial()} position={[0, 0.6, 0]}><cylinderGeometry args={[0.02, 0.02, 0.2]} /></mesh>
        </group>
      ))}
    </group>
  );
}

function GlassPedestal() {
  return (
    <group position={[-1.5, -3, 0]}>
      {/* Base */}
      <mesh material={getGlassMaterial()} position={[0, 0, 0]}>
        <cylinderGeometry args={[2, 2.5, 0.4, 64]} />
      </mesh>
      {/* Pillar Rings */}
      <mesh material={getGlassMaterial()} position={[0, 1.5, 0]}>
        <torusGeometry args={[1.2, 0.1, 16, 64]} />
      </mesh>
      <mesh material={getGlassMaterial()} position={[0, 3, 0]}>
        <torusGeometry args={[1.5, 0.1, 16, 64]} />
      </mesh>
      
      {/* Central Floating Diamond */}
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        <mesh material={getGlassMaterial()} position={[0, 5, 0]} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          <octahedronGeometry args={[1.5]} />
        </mesh>
      </Float>
      
      {/* Surrounding floating shards */}
      {Array.from({ length: 5 }).map((_, i) => (
        <Float key={i} speed={3} rotationIntensity={2} floatIntensity={3}>
          <mesh 
            material={getGlassMaterial()} 
            position={[
              Math.cos(i * Math.PI * 0.4) * 2.5, 
              4 + Math.sin(i) * 1.5, 
              Math.sin(i * Math.PI * 0.4) * 2.5
            ]}
            rotation={[Math.random(), Math.random(), 0]}
          >
            <tetrahedronGeometry args={[0.5]} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function AnimatedMannequin({ zOffset, speed = 2 }: { zOffset: number, speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    // Move forward along Z axis
    groupRef.current.position.z += speed * delta;
    
    // Loop back to start when reaching end of runway
    if (groupRef.current.position.z > 10) {
      groupRef.current.position.z -= 30; // Teleport back smoothly
    }

    // Mathematical walking animation based on Z position
    const walkCycle = groupRef.current.position.z * 1.5; 
    
    if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(walkCycle) * 0.6;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(walkCycle) * 0.6;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -Math.sin(walkCycle) * 0.4;
    if (rightArmRef.current) rightArmRef.current.rotation.x = Math.sin(walkCycle) * 0.4;
  });

  return (
    <group ref={groupRef} position={[-2, -2, zOffset]}>
      {/* Head */}
      <mesh material={getGlassMaterial()} position={[0, 4.5, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
      </mesh>
      {/* Neck */}
      <mesh material={getGlassMaterial()} position={[0, 3.8, 0]}>
        <cylinderGeometry args={[0.2, 0.25, 0.6, 32]} />
      </mesh>
      {/* Torso */}
      <mesh material={getGlassMaterial()} position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.9, 0.7, 2.2, 32]} />
      </mesh>
      {/* Hips */}
      <mesh material={getGlassMaterial()} position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.8, 32, 32]} />
      </mesh>

      {/* Left Leg (Pivot at hips) */}
      <group position={[-0.4, 1.1, 0]}>
        <mesh ref={leftLegRef} material={getGlassMaterial()} position={[0, -1.4, 0]}>
          <cylinderGeometry args={[0.3, 0.2, 2.4, 32]} />
        </mesh>
      </group>
      
      {/* Right Leg (Pivot at hips) */}
      <group position={[0.4, 1.1, 0]}>
        <mesh ref={rightLegRef} material={getGlassMaterial()} position={[0, -1.4, 0]}>
          <cylinderGeometry args={[0.3, 0.2, 2.4, 32]} />
        </mesh>
      </group>

      {/* Left Arm (Pivot at shoulders) */}
      <group position={[-1.1, 3.2, 0]}>
        <mesh ref={leftArmRef} material={getGlassMaterial()} position={[0, -1, 0]} rotation={[0, 0, 0.2]}>
          <cylinderGeometry args={[0.2, 0.15, 2, 32]} />
        </mesh>
      </group>

      {/* Right Arm (Pivot at shoulders) */}
      <group position={[1.1, 3.2, 0]}>
        <mesh ref={rightArmRef} material={getGlassMaterial()} position={[0, -1, 0]} rotation={[0, 0, -0.2]}>
          <cylinderGeometry args={[0.2, 0.15, 2, 32]} />
        </mesh>
      </group>
    </group>
  );
}



function RunwayCamera({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Tripod Legs */}
      <mesh material={getGlassMaterial()} position={[0, -1.2, 0.4]} rotation={[0.3, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.05, 2.5, 8]} />
      </mesh>
      <mesh material={getGlassMaterial()} position={[-0.3, -1.2, -0.4]} rotation={[-0.3, 0, 0.3]}>
        <cylinderGeometry args={[0.02, 0.05, 2.5, 8]} />
      </mesh>
      <mesh material={getGlassMaterial()} position={[0.3, -1.2, -0.4]} rotation={[-0.3, 0, -0.3]}>
        <cylinderGeometry args={[0.02, 0.05, 2.5, 8]} />
      </mesh>
      
      {/* Camera Body */}
      <mesh material={getGlassMaterial()} position={[0, 0, 0]}>
        <boxGeometry args={[0.3, 0.2, 0.4]} />
      </mesh>
      <mesh material={getGlassMaterial()} position={[0, 0, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.2, 16]} />
      </mesh>
    </group>
  );
}

function RunwayLightRig({ position, rotation, color }: { position: [number, number, number], rotation: [number, number, number], color: string }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Stand Base */}
      <mesh material={getGlassMaterial()} position={[0, -1.45, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 16]} />
      </mesh>
      {/* Stand Pole */}
      <mesh material={getGlassMaterial()} position={[0, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 3, 16]} />
      </mesh>
      
      {/* Light Head */}
      <group position={[0, 1.6, 0]} rotation={[-0.5, 0, 0]}> {/* Angled down towards runway */}
        <mesh material={getGlassMaterial()} position={[0, 0, 0]}>
          <boxGeometry args={[0.6, 0.6, 0.4]} />
        </mesh>
        <mesh material={getGlassMaterial()} position={[0, 0, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.1, 16]} />
        </mesh>
        {/* Real Light Bulb */}
        <pointLight position={[0, 0, 0.4]} intensity={5} distance={15} color={color} />
      </group>
    </group>
  );
}

function RunwayLoop() {
  return (
    <group>
      {/* Thin glass runway lowered so mannequins walk ON it, not through it */}
      <mesh material={getGlassMaterial()} position={[-2, -3.55, 0]}>
        <boxGeometry args={[3, 0.1, 40]} />
      </mesh>
      
      {/* Multiple animated mannequins looping infinitely */}
      <AnimatedMannequin zOffset={-20} speed={2} />
      <AnimatedMannequin zOffset={-10} speed={2} />
      <AnimatedMannequin zOffset={0} speed={2} />

      {/* Cameras and Lights along the left side of the runway */}
      <RunwayCamera position={[-4, -2.35, -5]} rotation={[0, Math.PI / 2.5, 0]} />
      <RunwayLightRig position={[-4.5, -2.05, -10]} rotation={[0, Math.PI / 3, 0]} color="#d4ff33" />
      <RunwayCamera position={[-4, -2.35, 0]} rotation={[0, Math.PI / 2, 0]} />
      <RunwayLightRig position={[-4.5, -2.05, 5]} rotation={[0, Math.PI / 2.5, 0]} color="#a891ea" />

      {/* Cameras and Lights along the right side of the runway */}
      <RunwayLightRig position={[0.5, -2.05, -8]} rotation={[0, -Math.PI / 3, 0]} color="#ffffff" />
      <RunwayCamera position={[0, -2.35, -3]} rotation={[0, -Math.PI / 2.5, 0]} />
      <RunwayLightRig position={[0.5, -2.05, 2]} rotation={[0, -Math.PI / 2, 0]} color="#d4ff33" />
      <RunwayCamera position={[0, -2.35, 8]} rotation={[0, -Math.PI / 3, 0]} />
    </group>
  );
}

function CameraController({ category, isWardrobe }: { category: string, isWardrobe: boolean }) {
  const controlsRef = useRef<React.ElementRef<typeof CameraControls>>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    
    if (isWardrobe) {
      controlsRef.current.setLookAt(0, 0, 10, -1.5, 1, 0, true);
      return;
    }

    switch (category) {
      case "top":
      case "outerwear":
      case "one_piece":
        controlsRef.current.setLookAt(-1.5, 1, 4, -1.5, 0.5, 0, true);
        break;
      case "bottom":
        controlsRef.current.setLookAt(-1.5, -1, 4, -1.5, -1, 0, true);
        break;
      case "footwear":
        controlsRef.current.setLookAt(-1.5, -3, 3.5, -1.5, -3.5, 0, true);
        break;
      case "accessory":
        controlsRef.current.setLookAt(-1.5, 3, 3.5, -1.5, 2.5, 0, true);
        break;
      case "all":
      default:
        controlsRef.current.setLookAt(0, 0, 8, 0, 0, 0, true);
        break;
    }
  }, [category, isWardrobe]);

  return (
    <CameraControls 
      ref={controlsRef}
      makeDefault 
      minDistance={2} 
      maxDistance={12} 
      maxPolarAngle={Math.PI / 1.5}
      smoothTime={0.4}
    />
  );
}

export function ClosetScene3D({ selectedCategory, modelType = 'male' }: ClosetScene3DProps) {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "auto", background: "linear-gradient(to bottom, var(--bg-primary), #EAEAEE)" }}>
      <Canvas camera={{ position: [-5, 0, 8], fov: 45 }} gl={{ antialias: true }}>
        <Suspense fallback={null}>
          <Environment preset="city" />
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, 10, -5]} intensity={0.5} color="#d4ff33" />
          <directionalLight position={[0, -10, 0]} intensity={0.5} color="#a891ea" />
          
          {modelType === 'stylist' ? (
            <RunwayLoop />
          ) : (
            <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
              {modelType === 'female' ? <FemaleMannequin /> : 
               modelType === 'wardrobe' ? <GlassWardrobe /> : 
               modelType === 'pedestal' ? <GlassPedestal /> : 
               <Mannequin />}
            </Float>
          )}

          <ContactShadows position={[0, -4, 0]} opacity={0.5} scale={10} blur={2} far={10} color="#000000" />
          <CameraController category={selectedCategory} isWardrobe={modelType === 'wardrobe'} />
        </Suspense>
      </Canvas>
    </div>
  );
}
