"use client";

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface RoadBikeProps {
  crankAngle?: number;
  scale?: number;
}

export const RoadBike: React.FC<RoadBikeProps> = ({ crankAngle = 0, scale = 1 }) => {
  const wheelRotation = (crankAngle * Math.PI / 180) * 2.5; // Gear ratio approximation

  return (
    <Canvas camera={{ position: [2, 1, 2], fov: 50 }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={1} castShadow />
      <Environment preset="sunset" />
      
      <group scale={scale}>
        <BikeFrame />
        <Wheels wheelRotation={wheelRotation} />
        <Drivetrain crankAngle={crankAngle} />
        <Cockpit />
        <Saddle />
      </group>
      
      <ContactShadows 
        position={[0, -0.35, 0]} 
        opacity={0.4} 
        width={3} 
        height={3} 
        blur={2.5} 
        far={1} 
      />
      
      <OrbitControls 
        enablePan={true} 
        enableZoom={true} 
        enableRotate={true}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
};

const BikeFrame: React.FC = () => {
  const frameGeometry = new THREE.CylinderGeometry(0.015, 0.015, 1);
  const frameGeometry2 = new THREE.CylinderGeometry(0.012, 0.012, 1);
  
  return (
    <group>
      {/* Seat tube */}
      <mesh position={[0, 0.3, 0]} rotation={[0, 0, -Math.PI * 0.095]}>
        <cylinderGeometry args={[0.015, 0.015, 0.6]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      
      {/* Top tube */}
      <mesh position={[0.25, 0.55, 0]} rotation={[0, 0, -Math.PI * 0.02]}>
        <cylinderGeometry args={[0.012, 0.012, 0.55]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      
      {/* Down tube */}
      <mesh position={[0.3, 0.15, 0]} rotation={[0, 0, -Math.PI * 0.22]}>
        <cylinderGeometry args={[0.018, 0.018, 0.65]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      
      {/* Head tube */}
      <mesh position={[0.52, 0.42, 0]} rotation={[0, 0, -Math.PI * 0.095]}>
        <cylinderGeometry args={[0.022, 0.022, 0.15]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      
      {/* Fork */}
      <mesh position={[0.52, 0.18, 0]} rotation={[0, 0, -Math.PI * 0.095]}>
        <cylinderGeometry args={[0.012, 0.012, 0.32]} />
        <meshStandardMaterial color="#34495e" metalness={0.7} roughness={0.15} />
      </mesh>
      
      {/* Chainstays */}
      <mesh position={[-0.25, -0.1, 0.02]} rotation={[0, 0, Math.PI * 0.08]}>
        <cylinderGeometry args={[0.01, 0.01, 0.42]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[-0.25, -0.1, -0.02]} rotation={[0, 0, Math.PI * 0.08]}>
        <cylinderGeometry args={[0.01, 0.01, 0.42]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      
      {/* Seatstays */}
      <mesh position={[-0.15, 0.25, 0.02]} rotation={[0, 0, Math.PI * 0.35]}>
        <cylinderGeometry args={[0.008, 0.008, 0.35]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[-0.15, 0.25, -0.02]} rotation={[0, 0, Math.PI * 0.35]}>
        <cylinderGeometry args={[0.008, 0.008, 0.35]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      
      {/* Seatpost */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.25]} />
        <meshStandardMaterial color="#34495e" metalness={0.7} roughness={0.15} />
      </mesh>
    </group>
  );
};

const Wheels: React.FC<{ wheelRotation: number }> = ({ wheelRotation }) => {
  return (
    <group>
      {/* Front wheel */}
      <group position={[0.52, 0.0, 0]} rotation={[wheelRotation, 0, 0]}>
        <Wheel />
      </group>
      
      {/* Rear wheel */}
      <group position={[-0.48, 0.0, 0]} rotation={[wheelRotation, 0, 0]}>
        <Wheel />
      </group>
    </group>
  );
};

const Wheel: React.FC = () => {
  return (
    <group>
      {/* Tire */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34, 0.012, 8, 24]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} metalness={0.1} />
      </mesh>
      
      {/* Rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.325, 0.008, 8, 24]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Hub */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.08]} />
        <meshStandardMaterial color="#34495e" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Spokes */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.16, 0, Math.sin(angle) * 0.16]}
            rotation={[0, angle, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.001, 0.001, 0.32]} />
            <meshStandardMaterial color="#bdc3c7" metalness={0.8} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
};

const Drivetrain: React.FC<{ crankAngle: number }> = ({ crankAngle }) => {
  return (
    <group position={[0, 0, 0]} rotation={[0, 0, crankAngle * Math.PI / 180]}>
      {/* Left crank arm */}
      <mesh position={[-0.08, 0, -0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.17]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.7} roughness={0.2} />
      </mesh>
      
      {/* Right crank arm */}
      <mesh position={[0.08, 0, 0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.17]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.7} roughness={0.2} />
      </mesh>
      
      {/* Chainring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.003]} />
        <meshStandardMaterial color="#34495e" metalness={0.8} roughness={0.15} />
      </mesh>
      
      {/* Left pedal */}
      <mesh position={[-0.17, 0, -0.08]}>
        <boxGeometry args={[0.08, 0.015, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} metalness={0.2} />
      </mesh>
      
      {/* Right pedal */}
      <mesh position={[0.17, 0, 0.08]}>
        <boxGeometry args={[0.08, 0.015, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} metalness={0.2} />
      </mesh>
    </group>
  );
};

const Cockpit: React.FC = () => {
  return (
    <group>
      {/* Stem */}
      <mesh position={[0.52, 0.5, 0]} rotation={[0, 0, -Math.PI * 0.05]}>
        <cylinderGeometry args={[0.015, 0.015, 0.1]} />
        <meshStandardMaterial color="#34495e" metalness={0.8} roughness={0.15} />
      </mesh>
      
      {/* Handlebar center */}
      <mesh position={[0.56, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.4]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.1} />
      </mesh>
      
      {/* Drop bar curves */}
      <group position={[0.56, 0.54, 0]}>
        {/* Left drop */}
        <group position={[0, 0, -0.2]}>
          <mesh position={[0.08, -0.05, 0]} rotation={[0, 0, Math.PI * 0.3]}>
            <cylinderGeometry args={[0.01, 0.01, 0.12]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.1} />
          </mesh>
          <mesh position={[0.12, -0.12, 0]} rotation={[0, 0, Math.PI * 0.5]}>
            <cylinderGeometry args={[0.01, 0.01, 0.08]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.1} />
          </mesh>
        </group>
        
        {/* Right drop */}
        <group position={[0, 0, 0.2]}>
          <mesh position={[0.08, -0.05, 0]} rotation={[0, 0, Math.PI * 0.3]}>
            <cylinderGeometry args={[0.01, 0.01, 0.12]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.1} />
          </mesh>
          <mesh position={[0.12, -0.12, 0]} rotation={[0, 0, Math.PI * 0.5]}>
            <cylinderGeometry args={[0.01, 0.01, 0.08]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.1} />
          </mesh>
        </group>
      </group>
      
      {/* Brake/shift hoods */}
      <mesh position={[0.54, 0.52, -0.15]} rotation={[Math.PI * 0.15, 0, 0]}>
        <boxGeometry args={[0.06, 0.08, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} metalness={0.1} />
      </mesh>
      
      <mesh position={[0.54, 0.52, 0.15]} rotation={[Math.PI * 0.15, 0, 0]}>
        <boxGeometry args={[0.06, 0.08, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} metalness={0.1} />
      </mesh>
    </group>
  );
};

const Saddle: React.FC = () => {
  return (
    <group position={[0, 0.77, 0]}>
      {/* Saddle */}
      <mesh>
        <boxGeometry args={[0.25, 0.03, 0.15]} />
        <meshStandardMaterial color="#2c3e50" roughness={0.4} metalness={0.3} />
      </mesh>
      
      {/* Saddle rails */}
      <mesh position={[-0.08, -0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[0.003, 0.003, 0.1]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.8} roughness={0.2} />
      </mesh>
      
      <mesh position={[0.08, -0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[0.003, 0.003, 0.1]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
};