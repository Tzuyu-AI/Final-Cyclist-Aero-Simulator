"use client";

import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Vector3, Euler, MathUtils } from 'three';
import * as THREE from 'three';

interface Joint {
  position: Vector3;
  rotation: Euler;
  parent?: Joint;
  children: Joint[];
  name: string;
  length?: number;
}

interface RiderParameters {
  height: number;
  inseam: number;
  torsoLength: number;
  armLength: number;
  shoulderWidth: number;
  legLength: number;
  wingspan: number;
}

interface ContactPoints {
  saddlePosition: Vector3;
  hoodPositions: { left: Vector3; right: Vector3 };
  pedalPositions: { left: Vector3; right: Vector3 };
}

interface ParametricRiderProps {
  parameters: RiderParameters;
  contactPoints: ContactPoints;
  crankAngle: number;
  postureMode?: 'relaxed' | 'aggressive';
  scale?: number;
}

// IK Solver using FABRIK algorithm
class FABRIKSolver {
  static solve(
    joints: Vector3[],
    target: Vector3,
    lengths: number[],
    iterations: number = 10,
    tolerance: number = 0.01
  ): Vector3[] {
    if (joints.length < 2) return joints;
    
    const result = joints.map(j => j.clone());
    const totalLength = lengths.reduce((sum, len) => sum + len, 0);
    
    // Check if target is reachable
    const distance = result[0].distanceTo(target);
    if (distance > totalLength) {
      // Stretch towards target
      const direction = target.clone().sub(result[0]).normalize();
      for (let i = 1; i < result.length; i++) {
        result[i] = result[i - 1].clone().add(direction.clone().multiplyScalar(lengths[i - 1]));
      }
      return result;
    }
    
    // FABRIK iterations
    for (let iter = 0; iter < iterations; iter++) {
      // Forward pass
      result[result.length - 1].copy(target);
      for (let i = result.length - 2; i >= 0; i--) {
        const direction = result[i].clone().sub(result[i + 1]).normalize();
        result[i] = result[i + 1].clone().add(direction.multiplyScalar(lengths[i]));
      }
      
      // Backward pass
      const origin = joints[0].clone();
      result[0].copy(origin);
      for (let i = 1; i < result.length; i++) {
        const direction = result[i].clone().sub(result[i - 1]).normalize();
        result[i] = result[i - 1].clone().add(direction.multiplyScalar(lengths[i - 1]));
      }
      
      // Check convergence
      if (result[result.length - 1].distanceTo(target) < tolerance) {
        break;
      }
    }
    
    return result;
  }
}

// Parametric Rider Component
function RiderMesh({ parameters, contactPoints, crankAngle, postureMode = 'relaxed', scale = 1 }: ParametricRiderProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Calculate segment lengths from parameters
  const segmentLengths = useMemo(() => {
    const { height, legLength, wingspan } = parameters;
    
    return {
      femur: legLength * 0.53,
      tibia: legLength * 0.47,
      foot: height * 0.15,
      torso: Math.max(height * 0.28, height - (height * 0.12) - legLength),
      upperArm: wingspan * 0.44 * 0.52,
      foreArm: wingspan * 0.44 * 0.48,
      neck: height * 0.05,
      head: height * 0.12
    };
  }, [parameters]);
  
  // Calculate joint positions using IK
  const jointPositions = useMemo(() => {
    const { saddlePosition, hoodPositions, pedalPositions } = contactPoints;
    
    // Pelvis position (slightly behind saddle for realistic posture)
    const pelvisOffset = postureMode === 'aggressive' ? 0.02 : 0.05;
    const pelvis = saddlePosition.clone().add(new Vector3(-pelvisOffset * scale, 0, 0));
    
    // Calculate pedal positions based on crank angle
    const crankRadius = 0.175; // Standard crank length in meters
    const leftPedalAngle = crankAngle;
    const rightPedalAngle = crankAngle + Math.PI;
    
    const leftPedal = new Vector3(
      pedalPositions.left.x + Math.cos(leftPedalAngle) * crankRadius,
      pedalPositions.left.y + Math.sin(leftPedalAngle) * crankRadius,
      pedalPositions.left.z - 0.086 // Half of pedal spacing
    );
    
    const rightPedal = new Vector3(
      pedalPositions.right.x + Math.cos(rightPedalAngle) * crankRadius,
      pedalPositions.right.y + Math.sin(rightPedalAngle) * crankRadius,
      pedalPositions.right.z + 0.086
    );
    
    // Hip positions
    const hipWidth = parameters.shoulderWidth * 0.7;
    const leftHip = pelvis.clone().add(new Vector3(0, 0, -hipWidth / 2));
    const rightHip = pelvis.clone().add(new Vector3(0, 0, hipWidth / 2));
    
    // Solve leg IK
    const leftLegChain = [leftHip, leftHip.clone(), leftPedal.clone()];
    const rightLegChain = [rightHip, rightHip.clone(), rightPedal.clone()];
    
    const leftLegSolved = FABRIKSolver.solve(
      leftLegChain,
      leftPedal,
      [segmentLengths.femur, segmentLengths.tibia],
      15
    );
    
    const rightLegSolved = FABRIKSolver.solve(
      rightLegChain,
      rightPedal,
      [segmentLengths.femur, segmentLengths.tibia],
      15
    );
    
    // Torso angle based on posture mode
    const torsoAngle = postureMode === 'aggressive' ? -40 : -25;
    const torsoDirection = new Vector3(Math.cos(MathUtils.degToRad(torsoAngle)), Math.sin(MathUtils.degToRad(torsoAngle)), 0);
    
    // Chest and head positions
    const chest = pelvis.clone().add(torsoDirection.clone().multiplyScalar(segmentLengths.torso));
    const neck = chest.clone().add(torsoDirection.clone().multiplyScalar(segmentLengths.neck));
    const head = neck.clone().add(new Vector3(0, segmentLengths.head, 0));
    
    // Shoulder positions
    const shoulderOffset = new Vector3(0, 0, parameters.shoulderWidth / 2);
    const leftShoulder = chest.clone().sub(shoulderOffset);
    const rightShoulder = chest.clone().add(shoulderOffset);
    
    // Solve arm IK
    const leftArmChain = [leftShoulder, leftShoulder.clone(), hoodPositions.left.clone()];
    const rightArmChain = [rightShoulder, rightShoulder.clone(), hoodPositions.right.clone()];
    
    const leftArmSolved = FABRIKSolver.solve(
      leftArmChain,
      hoodPositions.left,
      [segmentLengths.upperArm, segmentLengths.foreArm],
      15
    );
    
    const rightArmSolved = FABRIKSolver.solve(
      rightArmChain,
      hoodPositions.right,
      [segmentLengths.upperArm, segmentLengths.foreArm],
      15
    );
    
    return {
      pelvis,
      chest,
      neck,
      head,
      leftHip: leftLegSolved[0],
      leftKnee: leftLegSolved[1],
      leftAnkle: leftLegSolved[2],
      leftFoot: leftPedal,
      rightHip: rightLegSolved[0],
      rightKnee: rightLegSolved[1],
      rightAnkle: rightLegSolved[2],
      rightFoot: rightPedal,
      leftShoulder: leftArmSolved[0],
      leftElbow: leftArmSolved[1],
      leftWrist: leftArmSolved[2],
      leftHand: hoodPositions.left,
      rightShoulder: rightArmSolved[0],
      rightElbow: rightArmSolved[1],
      rightWrist: rightArmSolved[2],
      rightHand: hoodPositions.right
    };
  }, [contactPoints, crankAngle, postureMode, segmentLengths, parameters.shoulderWidth, scale]);
  
  // Animation with subtle lateral sway
  useFrame(() => {
    if (groupRef.current) {
      const sway = Math.sin(crankAngle * 2) * 0.01; // ±1cm lateral sway
      groupRef.current.position.z = sway;
    }
  });
  
  return (
    <group ref={groupRef} scale={scale}>
      {/* Head */}
      <mesh position={jointPositions.head.toArray()}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshLambertMaterial color="#FFDBAC" />
      </mesh>
      
      {/* Neck */}
      <mesh position={jointPositions.neck.toArray()}>
        <cylinderGeometry args={[0.04, 0.04, segmentLengths.neck]} />
        <meshLambertMaterial color="#FFDBAC" />
      </mesh>
      
      {/* Torso */}
      <mesh 
        position={[
          (jointPositions.pelvis.x + jointPositions.chest.x) / 2,
          (jointPositions.pelvis.y + jointPositions.chest.y) / 2,
          (jointPositions.pelvis.z + jointPositions.chest.z) / 2
        ]}
        rotation={[0, 0, Math.atan2(
          jointPositions.chest.y - jointPositions.pelvis.y,
          jointPositions.chest.x - jointPositions.pelvis.x
        )]}
      >
        <cylinderGeometry args={[0.15, 0.12, segmentLengths.torso]} />
        <meshLambertMaterial color="#FF6B35" />
      </mesh>
      
      {/* Left Arm */}
      <group>
        {/* Upper Arm */}
        <mesh 
          position={[
            (jointPositions.leftShoulder.x + jointPositions.leftElbow.x) / 2,
            (jointPositions.leftShoulder.y + jointPositions.leftElbow.y) / 2,
            (jointPositions.leftShoulder.z + jointPositions.leftElbow.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.leftElbow.y - jointPositions.leftShoulder.y,
            jointPositions.leftElbow.x - jointPositions.leftShoulder.x
          )]}
        >
          <cylinderGeometry args={[0.04, 0.04, segmentLengths.upperArm]} />
          <meshLambertMaterial color="#FF6B35" />
        </mesh>
        
        {/* Forearm */}
        <mesh 
          position={[
            (jointPositions.leftElbow.x + jointPositions.leftWrist.x) / 2,
            (jointPositions.leftElbow.y + jointPositions.leftWrist.y) / 2,
            (jointPositions.leftElbow.z + jointPositions.leftWrist.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.leftWrist.y - jointPositions.leftElbow.y,
            jointPositions.leftWrist.x - jointPositions.leftElbow.x
          )]}
        >
          <cylinderGeometry args={[0.035, 0.035, segmentLengths.foreArm]} />
          <meshLambertMaterial color="#FFDBAC" />
        </mesh>
        
        {/* Hand */}
        <mesh position={jointPositions.leftHand.toArray()}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
      </group>
      
      {/* Right Arm */}
      <group>
        {/* Upper Arm */}
        <mesh 
          position={[
            (jointPositions.rightShoulder.x + jointPositions.rightElbow.x) / 2,
            (jointPositions.rightShoulder.y + jointPositions.rightElbow.y) / 2,
            (jointPositions.rightShoulder.z + jointPositions.rightElbow.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.rightElbow.y - jointPositions.rightShoulder.y,
            jointPositions.rightElbow.x - jointPositions.rightShoulder.x
          )]}
        >
          <cylinderGeometry args={[0.04, 0.04, segmentLengths.upperArm]} />
          <meshLambertMaterial color="#FF6B35" />
        </mesh>
        
        {/* Forearm */}
        <mesh 
          position={[
            (jointPositions.rightElbow.x + jointPositions.rightWrist.x) / 2,
            (jointPositions.rightElbow.y + jointPositions.rightWrist.y) / 2,
            (jointPositions.rightElbow.z + jointPositions.rightWrist.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.rightWrist.y - jointPositions.rightElbow.y,
            jointPositions.rightWrist.x - jointPositions.rightElbow.x
          )]}
        >
          <cylinderGeometry args={[0.035, 0.035, segmentLengths.foreArm]} />
          <meshLambertMaterial color="#FFDBAC" />
        </mesh>
        
        {/* Hand */}
        <mesh position={jointPositions.rightHand.toArray()}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
      </group>
      
      {/* Left Leg */}
      <group>
        {/* Thigh */}
        <mesh 
          position={[
            (jointPositions.leftHip.x + jointPositions.leftKnee.x) / 2,
            (jointPositions.leftHip.y + jointPositions.leftKnee.y) / 2,
            (jointPositions.leftHip.z + jointPositions.leftKnee.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.leftKnee.y - jointPositions.leftHip.y,
            jointPositions.leftKnee.x - jointPositions.leftHip.x
          )]}
        >
          <cylinderGeometry args={[0.06, 0.06, segmentLengths.femur]} />
          <meshLambertMaterial color="#333333" />
        </mesh>
        
        {/* Shin */}
        <mesh 
          position={[
            (jointPositions.leftKnee.x + jointPositions.leftAnkle.x) / 2,
            (jointPositions.leftKnee.y + jointPositions.leftAnkle.y) / 2,
            (jointPositions.leftKnee.z + jointPositions.leftAnkle.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.leftAnkle.y - jointPositions.leftKnee.y,
            jointPositions.leftAnkle.x - jointPositions.leftKnee.x
          )]}
        >
          <cylinderGeometry args={[0.04, 0.04, segmentLengths.tibia]} />
          <meshLambertMaterial color="#FFDBAC" />
        </mesh>
        
        {/* Foot/Shoe */}
        <mesh position={jointPositions.leftFoot.toArray()}>
          <boxGeometry args={[0.25, 0.08, 0.1]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
      </group>
      
      {/* Right Leg */}
      <group>
        {/* Thigh */}
        <mesh 
          position={[
            (jointPositions.rightHip.x + jointPositions.rightKnee.x) / 2,
            (jointPositions.rightHip.y + jointPositions.rightKnee.y) / 2,
            (jointPositions.rightHip.z + jointPositions.rightKnee.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.rightKnee.y - jointPositions.rightHip.y,
            jointPositions.rightKnee.x - jointPositions.rightHip.x
          )]}
        >
          <cylinderGeometry args={[0.06, 0.06, segmentLengths.femur]} />
          <meshLambertMaterial color="#333333" />
        </mesh>
        
        {/* Shin */}
        <mesh 
          position={[
            (jointPositions.rightKnee.x + jointPositions.rightAnkle.x) / 2,
            (jointPositions.rightKnee.y + jointPositions.rightAnkle.y) / 2,
            (jointPositions.rightKnee.z + jointPositions.rightAnkle.z) / 2
          ]}
          rotation={[0, 0, Math.atan2(
            jointPositions.rightAnkle.y - jointPositions.rightKnee.y,
            jointPositions.rightAnkle.x - jointPositions.rightKnee.x
          )]}
        >
          <cylinderGeometry args={[0.04, 0.04, segmentLengths.tibia]} />
          <meshLambertMaterial color="#FFDBAC" />
        </mesh>
        
        {/* Foot/Shoe */}
        <mesh position={jointPositions.rightFoot.toArray()}>
          <boxGeometry args={[0.25, 0.08, 0.1]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
      </group>
      
      {/* Joint markers for visualization */}
      {Object.entries(jointPositions).map(([name, position]) => (
        <mesh key={name} position={position.toArray()}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshBasicMaterial color="#FF0000" transparent opacity={0.3} />
        </mesh>
      ))}
    </group>
  );
}

export const ParametricRider: React.FC<ParametricRiderProps> = (props) => {
  return (
    <Canvas
      camera={{ position: [3, 1, 2], fov: 50 }}
      style={{ width: '100%', height: '600px' }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.3} />
      
      <RiderMesh {...props} />
      
      {/* Grid for reference */}
      <gridHelper args={[10, 20, '#cccccc', '#eeeeee']} position={[0, -1, 0]} />
    </Canvas>
  );
};