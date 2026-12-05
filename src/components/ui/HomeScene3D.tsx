"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, ContactShadows } from "@react-three/drei";
import { useRef, Suspense, useEffect } from "react";
import * as THREE from "three";

// Premium glass material — lazily initialized to avoid SSR crashes
let _glassMaterial: THREE.MeshPhysicalMaterial | null = null;
function getGlassMaterial() {
  if (!_glassMaterial) {
    _glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.1,
      transmission: 0.95,
      ior: 1.5,
      thickness: 2,
      transparent: true,
      opacity: 1,
    });
  }
  return _glassMaterial;
}

// A floating glass shard
function GlassShard({ position, rotation, scale, speed, scrollOffset }: { position: [number, number, number], rotation: [number, number, number], scale: number, speed: number, scrollOffset: React.MutableRefObject<number> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Rotate based on time and scroll offset
      meshRef.current.rotation.x = rotation[0] + state.clock.elapsedTime * speed + scrollOffset.current * 0.05;
      meshRef.current.rotation.y = rotation[1] + state.clock.elapsedTime * speed * 1.2 - scrollOffset.current * 0.05;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed) * 0.5 + (scrollOffset.current * 0.02);
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <octahedronGeometry args={[1, 0]} />
      <meshPhysicalMaterial 
        color={0xffffff} 
        transmission={0.9} 
        roughness={0.1} 
        ior={1.4} 
        thickness={1} 
      />
    </mesh>
  );
}

// Mannequin built from primitives
function Mannequin({ position, rotation, pose = 0 }: { position: [number, number, number], rotation: [number, number, number], pose?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  // Apply some pose variations
  const leftArmRot: [number, number, number] = pose === 1 ? [0, 0, 0.5] : pose === 2 ? [0, 0, -0.5] : [0, 0, 0.2];
  const rightArmRot: [number, number, number] = pose === 1 ? [0, 0, -0.2] : pose === 2 ? [0, 0, 0.5] : [0, 0, -0.2];

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <mesh material={getGlassMaterial()} position={[0, 4.5, 0]}><sphereGeometry args={[0.5, 32, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0, 3.8, 0]}><cylinderGeometry args={[0.2, 0.25, 0.6, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0, 2.5, 0]}><cylinderGeometry args={[0.9, 0.7, 2.2, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0, 1.1, 0]}><sphereGeometry args={[0.8, 32, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[-0.4, -0.3, 0]}><cylinderGeometry args={[0.3, 0.2, 2.4, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[0.4, -0.3, 0]}><cylinderGeometry args={[0.3, 0.2, 2.4, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[-1.2, 2.2, 0]} rotation={leftArmRot}><cylinderGeometry args={[0.2, 0.15, 2, 32]} /></mesh>
      <mesh material={getGlassMaterial()} position={[1.2, 2.2, 0]} rotation={rightArmRot}><cylinderGeometry args={[0.2, 0.15, 2, 32]} /></mesh>
    </group>
  );
}

// The main scene that reacts to scroll
function ScrollScene() {
  const { camera } = useThree();
  const scrollOffset = useRef(0);
  const targetScroll = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      // Calculate scroll progress (0 to 1) or absolute pixels
      targetScroll.current = window.scrollY;
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useFrame(() => {
    // Lerp scroll offset for smoothness
    scrollOffset.current = THREE.MathUtils.lerp(scrollOffset.current, targetScroll.current, 0.05);

    // Camera movement based on scroll
    // Start at Z=10, move deep into negative Z as we scroll
    const progress = scrollOffset.current * 0.01;
    
    camera.position.z = 10 - progress * 1.5;
    
    // Add some dynamic rotation and sway to camera
    camera.position.x = Math.sin(progress * 0.5) * 3;
    camera.position.y = 2 + Math.cos(progress * 0.3) * 1;
    
    // Always look at a point slightly ahead of the camera, but oscillating
    camera.lookAt(
      Math.sin(progress * 0.6) * 2,
      2 + Math.sin(progress * 0.4),
      camera.position.z - 10
    );
  });

  return (
    <group>
      {/* Central Hero Mannequin */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <Mannequin position={[0, -2, 5]} rotation={[0, -0.2, 0]} pose={0} />
      </Float>

      {/* Runway of Mannequins */}
      {Array.from({ length: 15 }).map((_, i) => {
        const zPos = -i * 10;
        const xOffset = i % 2 === 0 ? -4 : 4;
        return (
          <Float key={`man-${i}`} speed={1.5 + Math.random()} rotationIntensity={0.2} floatIntensity={2}>
            <Mannequin 
              position={[xOffset, -2, zPos]} 
              rotation={[0, xOffset > 0 ? -0.5 : 0.5, 0]} 
              pose={i % 3} 
            />
          </Float>
        );
      })}

      {/* Floating Geometric Shards (Crazy effect) */}
      {Array.from({ length: 40 }).map((_, i) => {
        const zPos = 5 - (i * 4);
        const xOffset = (Math.random() - 0.5) * 20;
        const yOffset = (Math.random() - 0.5) * 15;
        return (
          <GlassShard 
            key={`shard-${i}`}
            position={[xOffset, yOffset, zPos]}
            rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}
            scale={Math.random() * 1.5 + 0.5}
            speed={Math.random() * 0.5 + 0.2}
            scrollOffset={scrollOffset}
          />
        );
      })}
      
      {/* Ground shadows for realism */}
      <ContactShadows position={[0, -4, 0]} opacity={0.4} scale={50} blur={2} far={10} color="#000000" />
    </group>
  );
}

export function HomeScene3D() {
  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", zIndex: 0, pointerEvents: "none", background: "linear-gradient(to bottom, var(--bg-primary), #EAEAEE)" }}>
      <Canvas gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}>
          <Environment preset="city" />
          <ambientLight intensity={0.5} />
          
          {/* Vibrant colorful lights to hit the glass */}
          <directionalLight position={[10, 10, 5]} intensity={2} color="#ffffff" />
          <directionalLight position={[-10, 10, -5]} intensity={1.5} color="#d4ff33" />
          <directionalLight position={[0, -10, 0]} intensity={1.5} color="#a891ea" />
          
          <ScrollScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
