export type HeightUnit = 'cm' | 'ft';
export type WeightUnit = 'kg' | 'lbs';

export interface RiderParameters {
  age: number;        // 10–100
  height: number;     // value in current heightUnit
  weight: number;     // value in current weightUnit
  wingspan: number;   // cm
  legLength: number;  // cm
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
}

export interface SimulationMetrics {
  powerOutput: number;      // W
  speedKmh: number;         // km/h
  dragCoefficient: number;  // Cd
  frontalArea: number;      // m^2
  cda: number;              // CdA m^2
  airResistance: number;    // N at steady speed
}

// constants
const RHO = 1.225;      // kg/m^3
const Crr = 0.005;      // rolling resistance (asphalt)
const ETA = 0.97;       // drivetrain eff.
const G = 9.81;         // m/s^2

export function toMetric(p: RiderParameters) {
  const heightCm = p.heightUnit === 'cm' ? p.height : p.height * 30.48; // 1 ft = 30.48 cm
  const weightKg = p.weightUnit === 'kg' ? p.weight : p.weight * 0.45359237;
  return { ...p, heightCm, weightKg };
}

// DuBois BSA (m^2), H in cm, W in kg
export function bodySurfaceArea(heightCm: number, weightKg: number) {
  return 0.007184 * Math.pow(weightKg, 0.425) * Math.pow(heightCm, 0.725);
}

export function estimateFrontalArea(heightCm: number, weightKg: number) {
  // Standing frontal area ≈ BSA * 0.266, road-aero reduction ~35%
  const bsa = bodySurfaceArea(heightCm, weightKg);
  return bsa * 0.266 * 0.65; // m^2
}

export function estimateCd(p: RiderParameters, heightCm: number, weightKg: number) {
  // Base Cd for rider+bike in aero drops: ~0.80, adjust for body proportions
  const baseCd = 0.80;
  const heightFactor = 1 + (heightCm - 175) * 0.001;      // +/- ~5% over ±50 cm
  const weightFactor = 1 + (weightKg - 70) * 0.002;        // +/- ~8% over ±40 kg
  const wingspanDelta = p.wingspan - heightCm;
  const wingspanFactor = 1 - wingspanDelta * 0.002;        // slightly better if compact
  // clamp for sanity
  return Math.min(1.1, Math.max(0.5, baseCd * heightFactor * weightFactor * wingspanFactor));
}

// Age-scaled sustainable W/kg and "max" (simple model)
export function estimatePowers(p: RiderParameters, weightKg: number) {
  const ageFactor = Math.max(0.6, Math.min(1.1, 1 - (p.age - 25) * 0.01));
  const baseWkg = 3.5;                    // trained recreational
  const maxPower = weightKg * baseWkg * ageFactor;    // W
  const steadyPower = maxPower * 0.85;
  return { steadyPower, maxPower };
}

// Solve v from P on flat: P = (0.5*rho*CdA*v^3 + Crr*m*g*v)/eta
export function speedFromPower(powerW: number, massKg: number, cda: number) {
  let lo = 0, hi = 30; // m/s
  for (let i = 0; i < 40; i++) {
    const v = (lo + hi) / 2;
    const aero = 0.5 * RHO * cda * v * v * v;
    const roll = Crr * massKg * G * v;
    const P = (aero + roll) / ETA;
    if (P > powerW) hi = v; else lo = v;
  }
  return (lo + hi) / 2;
}

export function computeMetrics(p: RiderParameters): SimulationMetrics {
  const { heightCm, weightKg } = toMetric(p);
  const A = estimateFrontalArea(heightCm, weightKg);
  const Cd = estimateCd(p, heightCm, weightKg);
  const CdA = Cd * A;

  const { steadyPower } = estimatePowers(p, weightKg);
  const v = speedFromPower(steadyPower, weightKg, CdA); // m/s

  const aeroForce = 0.5 * RHO * CdA * v * v; // N
  return {
    powerOutput: Math.round(steadyPower),
    speedKmh: +(v * 3.6).toFixed(1),
    dragCoefficient: +Cd.toFixed(3),
    frontalArea: +A.toFixed(3),
    cda: +CdA.toFixed(3),
    airResistance: Math.round(aeroForce),
  };
}