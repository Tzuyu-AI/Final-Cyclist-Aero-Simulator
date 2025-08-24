"use client";

import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';

interface RiderParameters {
  weight: number;
  height: number;
  frontalArea: number;
  dragCoefficient: number;
  speed: number;
  position: 'upright' | 'drops' | 'aerobars';
  terrain: 'road' | 'track' | 'gravel';
}

interface Scene3DProps {
  riderParams: RiderParameters;
  isActive: boolean;
}

// Simple animated cube component
function AnimatedCube() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01;
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="#3b82f6" />
    </mesh>
  );
}

// Simple animated sphere component
function AnimatedSphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.8) * 3;
      meshRef.current.position.z = Math.cos(state.clock.elapsedTime * 0.8) * 3;
    }
  });

  return (
    <mesh ref={meshRef} position={[3, 1, 0]}>
      <sphereGeometry args={[0.8, 32, 32]} />
      <meshStandardMaterial color="#10b981" />
    </mesh>
  );
}

// Loading text component
function LoadingText() {
  return (
    <Text
      position={[0, -3, 0]}
      fontSize={0.8}
      color="#64748b"
      anchorX="center"
      anchorY="middle"
      font="/fonts/inter-regular.woff"
    >
      3D Simulation Loading...
    </Text>
  );
}

// Ground plane component
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#f8fafc" />
    </mesh>
  );
}

// Scene content component
function SceneContent({ riderParams, isActive }: Scene3DProps) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={1} 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-10, -10, -10]} intensity={0.3} />

      {/* Scene objects */}
      <Ground />
      <AnimatedCube />
      <AnimatedSphere />
      <LoadingText />

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={20}
        target={[0, 0, 0]}
      />
    </>
  );
}

// Error boundary component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('3D Scene Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
          <div className="text-center p-8">
            <div className="text-gray-600 mb-2">
              Unable to load 3D simulation
            </div>
            <div className="text-sm text-gray-500">
              Please check your browser compatibility
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Loading fallback component
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
      <div className="text-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <div className="text-gray-600 font-medium">Loading 3D Scene...</div>
        <div className="text-sm text-gray-500 mt-1">Initializing renderer</div>
      </div>
    </div>
  );
}

// Main fallback scene component
export const FallbackScene3D: React.FC<Scene3DProps> = ({ riderParams, isActive }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <LoadingFallback />;
  }

  return (
    <ErrorBoundary>
      <div className="w-full h-full bg-gradient-to-br from-slate-50 to-blue-50 rounded-lg overflow-hidden">
        <Suspense fallback={<LoadingFallback />}>
          <Canvas
            camera={{ 
              position: [8, 6, 8], 
              fov: 50,
              near: 0.1,
              far: 1000
            }}
            shadows
            gl={{ 
              antialias: true,
              alpha: true,
              powerPreference: "high-performance"
            }}
            style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}
          >
            <SceneContent riderParams={riderParams} isActive={isActive} />
          </Canvas>
        </Suspense>
        
        {/* Debug info overlay */}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-xs space-y-1">
          <div className="font-medium text-gray-700">Fallback Scene Active</div>
          <div className="text-gray-500">Speed: {riderParams.speed} km/h</div>
          <div className="text-gray-500">Position: {riderParams.position}</div>
          <div className="text-gray-500">Terrain: {riderParams.terrain}</div>
        </div>
      </div>
    </ErrorBoundary>
  );
};