"use client";

import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html } from '@react-three/drei';
import * as THREE from 'three';
import { RiderParameters, toMetric } from '@/lib/physics';
import { computeContacts, FitContacts } from '@/lib/fit';

interface Scene3DProps {
  riderParams: RiderParameters;
  className?: string;
  animationSpeed?: number;
}

type CameraView = 'front' | 'side' | '3/4' | 'top';
type HandPosition = 'tops' | 'hoods' | 'drops';

function LoadingFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-100">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-600">Loading 3D Scene...</p>
      </div>
    </div>
  );
}

function RealisticCyclist({ 
  riderParams, 
  animationSpeed = 1,
  handPosition = 'hoods'
}: { 
  riderParams: RiderParameters; 
  animationSpeed?: number;
  handPosition?: HandPosition;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bikeRef = useRef<THREE.Group>(null);
  const [crankAngle, setCrankAngle] = useState(0);

  // Convert parameters to metric and calculate fit
  const metricParams = useMemo(() => toMetric(riderParams), [riderParams]);
  const heightCm = metricParams.heightUnit === 'cm' ? metricParams.height : metricParams.height * 30.48;
  const scale = heightCm / 175; // Scale based on 175cm average
  
  const fitContacts = useMemo(() => 
    computeContacts(riderParams, crankAngle), 
    [riderParams, crankAngle]
  );

  // Animation loop
  useFrame((state, delta) => {
    const newAngle = crankAngle + (delta * animationSpeed * 120); // 120 RPM
    setCrankAngle(newAngle);
    
    // Subtle body sway synchronized with crank phase
    if (groupRef.current) {
      const sway = Math.sin(newAngle * Math.PI / 180 * 2) * 0.015; // ±1.5cm lateral sway
      groupRef.current.position.z = sway;
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      {/* Road Bike */}
      <group ref={bikeRef}>
        <BikeFrame />
        <Wheels crankAngle={crankAngle} />
        <Drivetrain crankAngle={crankAngle} />
        <DropHandlebar />
        <Saddle fitContacts={fitContacts} />
      </group>

      {/* Parametric Rider */}
      <ParametricRider 
        riderParams={riderParams}
        fitContacts={fitContacts}
        crankAngle={crankAngle}
        handPosition={handPosition}
        scale={scale}
      />
    </group>
  );
}

// Parametric Rider with IK
function ParametricRider({ 
  riderParams, 
  fitContacts, 
  crankAngle, 
  handPosition,
  scale 
}: {
  riderParams: RiderParameters;
  fitContacts: FitContacts;
  crankAngle: number;
  handPosition: HandPosition;
  scale: number;
}) {
  const metricParams = useMemo(() => toMetric(riderParams), [riderParams]);
  const heightCm = metricParams.heightUnit === 'cm' ? metricParams.height : metricParams.height * 30.48;
  
  // Segment length calculations
  const segments = useMemo(() => {
    const legLength = riderParams.legLength / 100; // Convert cm to meters
    const wingspan = riderParams.wingspan / 100;
    const height = heightCm / 100;
    
    return {
      femur: legLength * 0.53,
      tibia: legLength * 0.47,
      upperArm: wingspan * 0.44 * 0.52,
      foreArm: wingspan * 0.44 * 0.48,
      torso: Math.max(height * 0.28, height - (height * 0.12) - legLength),
      head: height * 0.12,
      neck: height * 0.05
    };
  }, [riderParams, heightCm]);

  // Calculate joint positions using simple IK
  const jointPositions = useMemo(() => {
    // Pelvis position (sitting on saddle)
    const pelvis = fitContacts.saddle.clone();
    
    // Torso angle based on riding position (25-40° from horizontal)
    const torsoAngle = -32 * Math.PI / 180; // 32° forward lean
    const torsoDir = new THREE.Vector3(Math.cos(torsoAngle), Math.sin(torsoAngle), 0);
    
    // Upper body positions
    const chest = pelvis.clone().add(torsoDir.clone().multiplyScalar(segments.torso * 0.7));
    const shoulders = chest.clone().add(torsoDir.clone().multiplyScalar(segments.torso * 0.3));
    const neck = shoulders.clone().add(new THREE.Vector3(0, segments.neck, 0));
    const head = neck.clone().add(new THREE.Vector3(0.05, segments.head, 0)); // Slight forward head position
    
    // Shoulder positions
    const shoulderWidth = 0.18; // 36cm shoulder width
    const leftShoulder = shoulders.clone().add(new THREE.Vector3(0, 0, -shoulderWidth));
    const rightShoulder = shoulders.clone().add(new THREE.Vector3(0, 0, shoulderWidth));
    
    // Hand targets based on position
    let leftHandTarget = fitContacts.leftHood.clone();
    let rightHandTarget = fitContacts.rightHood.clone();
    
    if (handPosition === 'drops') {
      leftHandTarget.y -= 0.09; // 9cm lower for drops
      rightHandTarget.y -= 0.09;
    }
    
    // Simple 2-joint IK for arms
    const leftArmLength = segments.upperArm + segments.foreArm;
    const rightArmLength = segments.upperArm + segments.foreArm;
    
    const leftArmDistance = leftShoulder.distanceTo(leftHandTarget);
    const rightArmDistance = rightShoulder.distanceTo(rightHandTarget);
    
    // Elbow positions using law of cosines
    const leftElbowAngle = Math.acos(
      Math.max(-1, Math.min(1, 
        (segments.upperArm * segments.upperArm + leftArmDistance * leftArmDistance - segments.foreArm * segments.foreArm) / 
        (2 * segments.upperArm * leftArmDistance)
      ))
    );
    
    const leftArmDirection = leftHandTarget.clone().sub(leftShoulder).normalize();
    const leftElbow = leftShoulder.clone()
      .add(leftArmDirection.clone().multiplyScalar(segments.upperArm * Math.cos(leftElbowAngle)))
      .add(new THREE.Vector3(0, -segments.upperArm * Math.sin(leftElbowAngle), 0));
    
    const rightElbowAngle = Math.acos(
      Math.max(-1, Math.min(1,
        (segments.upperArm * segments.upperArm + rightArmDistance * rightArmDistance - segments.foreArm * segments.foreArm) / 
        (2 * segments.upperArm * rightArmDistance)
      ))
    );
    
    const rightArmDirection = rightHandTarget.clone().sub(rightShoulder).normalize();
    const rightElbow = rightShoulder.clone()
      .add(rightArmDirection.clone().multiplyScalar(segments.upperArm * Math.cos(rightElbowAngle)))
      .add(new THREE.Vector3(0, -segments.upperArm * Math.sin(rightElbowAngle), 0));

    // Leg positions - hip to pedal IK
    const hipWidth = 0.12; // 24cm hip width
    const leftHip = pelvis.clone().add(new THREE.Vector3(0, 0, -hipWidth));
    const rightHip = pelvis.clone().add(new THREE.Vector3(0, 0, hipWidth));
    
    // Get pedal positions
    const leftPedal = fitContacts.leftPedal(crankAngle);
    const rightPedal = fitContacts.rightPedal(crankAngle);
    
    // Simple 2-joint IK for legs
    const leftLegDistance = leftHip.distanceTo(leftPedal);
    const rightLegDistance = rightHip.distanceTo(rightPedal);
    
    const leftKneeAngle = Math.acos(
      Math.max(-1, Math.min(1,
        (segments.femur * segments.femur + leftLegDistance * leftLegDistance - segments.tibia * segments.tibia) / 
        (2 * segments.femur * leftLegDistance)
      ))
    );
    
    const leftLegDirection = leftPedal.clone().sub(leftHip).normalize();
    const leftKnee = leftHip.clone()
      .add(leftLegDirection.clone().multiplyScalar(segments.femur * Math.cos(leftKneeAngle)))
      .add(new THREE.Vector3(segments.femur * Math.sin(leftKneeAngle), 0, 0)); // Knee forward
    
    const rightKneeAngle = Math.acos(
      Math.max(-1, Math.min(1,
        (segments.femur * segments.femur + rightLegDistance * rightLegDistance - segments.tibia * segments.tibia) / 
        (2 * segments.femur * rightLegDistance)
      ))
    );
    
    const rightLegDirection = rightPedal.clone().sub(rightHip).normalize();
    const rightKnee = rightHip.clone()
      .add(rightLegDirection.clone().multiplyScalar(segments.femur * Math.cos(rightKneeAngle)))
      .add(new THREE.Vector3(segments.femur * Math.sin(rightKneeAngle), 0, 0)); // Knee forward

    return {
      pelvis, chest, shoulders, neck, head,
      leftShoulder, rightShoulder,
      leftElbow, rightElbow,
      leftHandTarget, rightHandTarget,
      leftHip, rightHip,
      leftKnee, rightKnee,
      leftPedal, rightPedal
    };
  }, [fitContacts, crankAngle, segments, handPosition]);

  return (
    <group>
      {/* Head */}
      <mesh position={jointPositions.head.toArray()}>
        <sphereGeometry args={[0.12]} />
        <meshStandardMaterial color="#fdbcb4" />
      </mesh>

      {/* Neck */}
      <Limb 
        start={jointPositions.neck} 
        end={jointPositions.head} 
        radius={0.04} 
        color="#fdbcb4" 
      />

      {/* Torso */}
      <Limb 
        start={jointPositions.pelvis} 
        end={jointPositions.chest} 
        radius={0.15} 
        color="#3b82f6" 
      />

      {/* Left Arm */}
      <Limb 
        start={jointPositions.leftShoulder} 
        end={jointPositions.leftElbow} 
        radius={0.04} 
        color="#3b82f6" 
      />
      <Limb 
        start={jointPositions.leftElbow} 
        end={jointPositions.leftHandTarget} 
        radius={0.035} 
        color="#fdbcb4" 
      />

      {/* Right Arm */}
      <Limb 
        start={jointPositions.rightShoulder} 
        end={jointPositions.rightElbow} 
        radius={0.04} 
        color="#3b82f6" 
      />
      <Limb 
        start={jointPositions.rightElbow} 
        end={jointPositions.rightHandTarget} 
        radius={0.035} 
        color="#fdbcb4" 
      />

      {/* Hands */}
      <mesh position={jointPositions.leftHandTarget.toArray()}>
        <sphereGeometry args={[0.05]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      <mesh position={jointPositions.rightHandTarget.toArray()}>
        <sphereGeometry args={[0.05]} />
        <meshStandardMaterial color="#000" />
      </mesh>

      {/* Left Leg */}
      <Limb 
        start={jointPositions.leftHip} 
        end={jointPositions.leftKnee} 
        radius={0.06} 
        color="#1f2937" 
      />
      <Limb 
        start={jointPositions.leftKnee} 
        end={jointPositions.leftPedal} 
        radius={0.04} 
        color="#fdbcb4" 
      />

      {/* Right Leg */}
      <Limb 
        start={jointPositions.rightHip} 
        end={jointPositions.rightKnee} 
        radius={0.06} 
        color="#1f2937" 
      />
      <Limb 
        start={jointPositions.rightKnee} 
        end={jointPositions.rightPedal} 
        radius={0.04} 
        color="#fdbcb4" 
      />

      {/* Feet/Shoes */}
      <mesh position={jointPositions.leftPedal.toArray()}>
        <boxGeometry args={[0.25, 0.08, 0.1]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      <mesh position={jointPositions.rightPedal.toArray()}>
        <boxGeometry args={[0.25, 0.08, 0.1]} />
        <meshStandardMaterial color="#000" />
      </mesh>
    </group>
  );
}

// Helper component for limbs
function Limb({ start, end, radius, color }: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  radius: number;
  color: string;
}) {
  const midpoint = start.clone().add(end).multiplyScalar(0.5);
  const direction = end.clone().sub(start);
  const length = direction.length();
  
  // Calculate rotation to align cylinder with direction
  const up = new THREE.Vector3(0, 1, 0);
  const axis = up.clone().cross(direction.normalize());
  const angle = Math.acos(up.dot(direction.normalize()));
  
  return (
    <mesh 
      position={midpoint.toArray()}
      rotation={[axis.x * angle, axis.y * angle, axis.z * angle]}
    >
      <cylinderGeometry args={[radius, radius, length]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// Road bike components
function BikeFrame() {
  return (
    <group>
      {/* Main frame tubes */}
      <mesh position={[0, 0.3, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.015, 0.015, 0.6]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[0.25, 0.55, 0]} rotation={[0, 0, -0.05]}>
        <cylinderGeometry args={[0.012, 0.012, 0.55]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[0.3, 0.15, 0]} rotation={[0, 0, -0.7]}>
        <cylinderGeometry args={[0.018, 0.018, 0.65]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.2} />
      </mesh>
      {/* Add more frame elements as needed */}
    </group>
  );
}

function Wheels({ crankAngle }: { crankAngle: number }) {
  const wheelRotation = (crankAngle * Math.PI / 180) * 2.5;
  
  return (
    <group>
      {/* Front wheel */}
      <group position={[0.52, 0, 0]} rotation={[wheelRotation, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.012]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.325, 0.008]} />
          <meshStandardMaterial color="#7f8c8d" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
      
      {/* Rear wheel */}
      <group position={[-0.48, 0, 0]} rotation={[wheelRotation, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.012]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.325, 0.008]} />
          <meshStandardMaterial color="#7f8c8d" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

function Drivetrain({ crankAngle }: { crankAngle: number }) {
  return (
    <group rotation={[0, 0, crankAngle * Math.PI / 180]}>
      {/* Crank arms */}
      <mesh position={[-0.085, 0, -0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.17]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[0.085, 0, 0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.17]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.7} roughness={0.2} />
      </mesh>
      
      {/* Chainring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.003]} />
        <meshStandardMaterial color="#34495e" metalness={0.8} roughness={0.15} />
      </mesh>
      
      {/* Pedals */}
      <mesh position={[-0.17, 0, -0.08]}>
        <boxGeometry args={[0.08, 0.015, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
      </mesh>
      <mesh position={[0.17, 0, 0.08]}>
        <boxGeometry args={[0.08, 0.015, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
      </mesh>
    </group>
  );
}

function DropHandlebar() {
  return (
    <group position={[0.52, 0.54, 0]}>
      {/* Main bar */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.4]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>
      
      {/* Drops */}
      <mesh position={[0.08, -0.08, -0.2]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.01, 0.01, 0.12]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>
      <mesh position={[0.08, -0.08, 0.2]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.01, 0.01, 0.12]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>
    </group>
  );
}

function Saddle({ fitContacts }: { fitContacts: FitContacts }) {
  return (
    <group position={fitContacts.saddle.toArray()}>
      <mesh>
        <boxGeometry args={[0.25, 0.03, 0.15]} />
        <meshStandardMaterial color="#2c3e50" roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}

// Camera view controls
function CameraControls({ view, onViewChange }: {
  view: CameraView;
  onViewChange: (view: CameraView) => void;
}) {
  const views = [
    { name: 'Front', value: 'front' as CameraView },
    { name: 'Side', value: 'side' as CameraView },
    { name: '3/4', value: '3/4' as CameraView },
    { name: 'Top', value: 'top' as CameraView }
  ];

  return (
    <Html position={[0, 3, 0]} className="pointer-events-auto">
      <div className="flex gap-2 bg-black/50 rounded-lg p-2">
        {views.map(({ name, value }) => (
          <button
            key={value}
            onClick={() => onViewChange(value)}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              view === value 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </Html>
  );
}

export const Scene3D: React.FC<Scene3DProps> = ({
  riderParams,
  className = "",
  animationSpeed = 1
}) => {
  const [cameraView, setCameraView] = useState<CameraView>('3/4');
  const [handPosition, setHandPosition] = useState<HandPosition>('hoods');

  // Camera positions for different views
  const cameraPositions = {
    'front': [0, 1, 4],
    'side': [4, 1, 0],
    '3/4': [3, 2, 3],
    'top': [0, 6, 0]
  } as const;

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        camera={{
          position: cameraPositions[cameraView],
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        shadows
        dpr={[1, 2]}
      >
        {/* Lighting setup */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />

        {/* Environment */}
        <Environment preset="sunset" />

        {/* Ground with asphalt texture */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.35, 0]}
          receiveShadow
        >
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#4a5568" roughness={0.8} />
        </mesh>

        {/* Road centerline */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.345, 0]}
        >
          <planeGeometry args={[0.1, 20]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>

        {/* Contact shadows */}
        <ContactShadows
          position={[0, -0.35, 0]}
          opacity={0.4}
          width={4}
          height={4}
          blur={2.5}
          far={1}
        />

        {/* Main cyclist model */}
        <RealisticCyclist 
          riderParams={riderParams} 
          animationSpeed={animationSpeed}
          handPosition={handPosition}
        />

        {/* Camera controls */}
        <CameraControls 
          view={cameraView}
          onViewChange={setCameraView}
        />

        {/* Orbit controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={10}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2}
          target={[0, 0.5, 0]}
        />
      </Canvas>

      {/* Hand position controls */}
      <div className="absolute bottom-4 left-4 flex gap-2">
        {(['tops', 'hoods', 'drops'] as HandPosition[]).map((position) => (
          <button
            key={position}
            onClick={() => setHandPosition(position)}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              handPosition === position 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {position.charAt(0).toUpperCase() + position.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
};