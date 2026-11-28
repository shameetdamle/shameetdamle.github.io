export type ElbowConfiguration = 'elbow-up' | 'elbow-down';

export type ReachState = 'IN REACH' | 'CLAMPED';

export interface Point2D {
  x: number;
  y: number;
}

export interface KinematicsInput {
  targetX: number;
  targetY: number;
  link1Length: number;
  link2Length: number;
  elbow: ElbowConfiguration;
}

export interface KinematicsSolution {
  base: Point2D;
  elbowPoint: Point2D;
  endEffector: Point2D;
  requestedTarget: Point2D;
  theta1Rad: number;
  theta2Rad: number;
  theta1Deg: number;
  theta2Deg: number;
  minReach: number;
  maxReach: number;
  state: ReachState;
  elbowConfiguration: ElbowConfiguration;
}

const RAD_TO_DEG = 180 / Math.PI;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function normalizeAngleRad(rad: number): number {
  let angle = rad % (2 * Math.PI);
  if (angle > Math.PI) angle -= 2 * Math.PI;
  if (angle <= -Math.PI) angle += 2 * Math.PI;
  return angle;
}

/**
 * Frame-rate-independent exponential damping for smooth physical inertia.
 */
export function damp(current: number, target: number, lambda: number, dtSeconds: number): number {
  const safeDt = clamp(dtSeconds, 0, 0.1);
  const factor = 1 - Math.exp(-lambda * safeDt);
  return current + (target - current) * factor;
}

/**
 * Closed-form 2-DOF planar Inverse Kinematics solver via Law of Cosines.
 * Coordinate frame: base at (0, 0), +X right, +Y up, angles CCW.
 */
export function solvePlanar2DofIK(input: KinematicsInput): KinematicsSolution {
  const L1 = Math.max(20, input.link1Length);
  const L2 = Math.max(20, input.link2Length);
  const minReach = Math.abs(L1 - L2);
  const maxReach = L1 + L2;

  const rawDist = Math.hypot(input.targetX, input.targetY);
  const eps = 1e-4;

  let clampedX = input.targetX;
  let clampedY = input.targetY;
  let state: ReachState = 'IN REACH';

  if (rawDist < eps) {
    if (minReach > eps) {
      clampedX = minReach;
      clampedY = 0;
      state = 'CLAMPED';
    } else {
      clampedX = 0;
      clampedY = 0;
      state = 'IN REACH';
    }
  } else if (rawDist > maxReach) {
    const scale = maxReach / rawDist;
    clampedX = input.targetX * scale;
    clampedY = input.targetY * scale;
    state = 'CLAMPED';
  } else if (rawDist < minReach) {
    const scale = minReach / rawDist;
    clampedX = input.targetX * scale;
    clampedY = input.targetY * scale;
    state = 'CLAMPED';
  }

  const rSq = clampedX * clampedX + clampedY * clampedY;
  const cosTheta2 = clamp((rSq - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
  const magTheta2 = Math.acos(cosTheta2);

  // In +Y-up coordinates, negative theta2 selects elbow-up for +X targets
  const theta2Rad = normalizeAngleRad(
    input.elbow === 'elbow-up' ? -magTheta2 : magTheta2,
  );

  const k1 = L1 + L2 * Math.cos(theta2Rad);
  const k2 = L2 * Math.sin(theta2Rad);
  const theta1Rad = normalizeAngleRad(Math.atan2(clampedY, clampedX) - Math.atan2(k2, k1));

  const elbowX = L1 * Math.cos(theta1Rad);
  const elbowY = L1 * Math.sin(theta1Rad);
  const eeX = elbowX + L2 * Math.cos(theta1Rad + theta2Rad);
  const eeY = elbowY + L2 * Math.sin(theta1Rad + theta2Rad);

  return {
    base: { x: 0, y: 0 },
    elbowPoint: { x: elbowX, y: elbowY },
    endEffector: { x: eeX, y: eeY },
    requestedTarget: { x: input.targetX, y: input.targetY },
    theta1Rad,
    theta2Rad,
    theta1Deg: theta1Rad * RAD_TO_DEG,
    theta2Deg: theta2Rad * RAD_TO_DEG,
    minReach,
    maxReach,
    state,
    elbowConfiguration: input.elbow,
  };
}
