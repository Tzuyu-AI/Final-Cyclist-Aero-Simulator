import { RiderParameters } from './physics';
import { Vector3 } from 'three';

export interface FitContacts {
  saddle: Vector3;
  leftHood: Vector3;
  rightHood: Vector3;
  leftPedal: (crankAngle: number) => Vector3;
  rightPedal: (crankAngle: number) => Vector3;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function computeContacts(rider: RiderParameters, crankAngle: number = 0): FitContacts {
  // Convert all measurements to consistent units (metric)
  const height_cm = rider.heightUnit === 'cm' ? rider.height : rider.height * 30.48;
  const weight_kg = rider.weightUnit === 'kg' ? rider.weight : rider.weight * 0.453592;
  const wingspan_cm = rider.wingspan;
  const legLength_cm = rider.legLength;
  const legLength_m = legLength_cm / 100;
  
  // Core bike fit calculations
  const saddleHeight = (0.883 * legLength_cm) / 100; // Convert to meters
  const saddleSetback = clamp(0.06 * legLength_m, 0.03, 0.09);
  
  // Handlebar positioning
  const handlebarReach = clamp(
    0.40 + 0.001 * (wingspan_cm - height_cm),
    0.36,
    0.48
  );
  const handlebarDrop = clamp(
    0.10 + 0.002 * (height_cm - 175),
    0.06,
    0.14
  );
  
  // Contact point calculations (relative to bottom bracket at origin)
  const saddleContact = new Vector3(-saddleSetback, saddleHeight, 0);
  const hoodLeft = new Vector3(handlebarReach, saddleHeight - handlebarDrop, -0.18);
  const hoodRight = new Vector3(handlebarReach, saddleHeight - handlebarDrop, 0.18);
  
  // Pedal functions - circular motion with 0.17m crank arm radius
  const crankLength = 0.17; // Standard crank arm length in meters
  
  const pedalLeft = (angle: number): Vector3 => {
    const radians = (angle * Math.PI) / 180;
    return new Vector3(
      crankLength * Math.cos(radians),
      -crankLength * Math.sin(radians),
      -0.086 // Left pedal offset
    );
  };
  
  const pedalRight = (angle: number): Vector3 => {
    const radians = ((angle + 180) * Math.PI) / 180; // Right pedal 180° offset
    return new Vector3(
      crankLength * Math.cos(radians),
      -crankLength * Math.sin(radians),
      0.086 // Right pedal offset
    );
  };
  
  return {
    saddle: saddleContact,
    leftHood: hoodLeft,
    rightHood: hoodRight,
    leftPedal: pedalLeft,
    rightPedal: pedalRight
  };
}