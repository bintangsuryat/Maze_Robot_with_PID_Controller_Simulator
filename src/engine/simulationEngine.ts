import {
  LidarRay,
  LidarSummary,
  MotorConfig,
  PidConfig,
  PidDebugTerms,
  Point2D,
  RobotPose,
  RobotState,
  WallSegment,
} from '../types/simulation';

export const ROBOT_RADIUS = 13; // cm (26 cm diameter)
export const WHEEL_BASE = 22; // cm between left and right wheels
export const LIDAR_MAX_RANGE = 250; // cm
export const LIDAR_RAY_COUNT = 61; // -90° to +90° at 3° step
export const MAX_POSSIBLE_SPEED = 150; // cm/s = 100% PWM reference
export const MAX_TRAIL_POINTS = 480;

export interface PidRuntimeMemory {
  integral: number;
  prevError: number;
  filteredDerivative: number;
  hasPrev: boolean;
  recentErrors: number[];
  anchorX: number;
  anchorY: number;
  anchorTheta: number;
  anchorTime: number;
  hasAnchor: boolean;
  escapeTimer: number;
  escapeDir: number;
}

export function createPidMemory(): PidRuntimeMemory {
  return {
    integral: 0,
    prevError: 0,
    filteredDerivative: 0,
    hasPrev: false,
    recentErrors: [],
    anchorX: 0,
    anchorY: 0,
    anchorTheta: 0,
    anchorTime: 0,
    hasAnchor: false,
    escapeTimer: 0,
    escapeDir: 1,
  };
}

/**
 * Extracts merged exposed wall segments from a 2D grid (1 = wall, 0 = open)
 * for fast and exact 180-degree LiDAR raycasting.
 */
export function buildWallSegmentsFromGrid(
  grid: number[][],
  cellSize: number
): WallSegment[] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const segments: WallSegment[] = [];

  // Horizontal exposed edges (top edge of row r, bottom edge of row r)
  for (let r = 0; r < rows; r++) {
    // Top face of wall cells
    let startC = -1;
    for (let c = 0; c <= cols; c++) {
      const isWall = c < cols && grid[r][c] === 1;
      const aboveOpen = r === 0 ? true : c < cols && grid[r - 1][c] === 0;
      const exposed = isWall && aboveOpen;
      if (exposed && startC === -1) {
        startC = c;
      } else if (!exposed && startC !== -1) {
        segments.push({
          x1: startC * cellSize,
          y1: r * cellSize,
          x2: c * cellSize,
          y2: r * cellSize,
        });
        startC = -1;
      }
    }

    // Bottom face of wall cells
    startC = -1;
    for (let c = 0; c <= cols; c++) {
      const isWall = c < cols && grid[r][c] === 1;
      const belowOpen = r === rows - 1 ? true : c < cols && grid[r + 1][c] === 0;
      const exposed = isWall && belowOpen;
      if (exposed && startC === -1) {
        startC = c;
      } else if (!exposed && startC !== -1) {
        segments.push({
          x1: startC * cellSize,
          y1: (r + 1) * cellSize,
          x2: c * cellSize,
          y2: (r + 1) * cellSize,
        });
        startC = -1;
      }
    }
  }

  // Vertical exposed edges (left face and right face of wall cells)
  for (let c = 0; c < cols; c++) {
    let startR = -1;
    for (let r = 0; r <= rows; r++) {
      const isWall = r < rows && grid[r][c] === 1;
      const leftOpen = c === 0 ? true : r < rows && grid[r][c - 1] === 0;
      const exposed = isWall && leftOpen;
      if (exposed && startR === -1) {
        startR = r;
      } else if (!exposed && startR !== -1) {
        segments.push({
          x1: c * cellSize,
          y1: startR * cellSize,
          x2: c * cellSize,
          y2: r * cellSize,
        });
        startR = -1;
      }
    }

    startR = -1;
    for (let r = 0; r <= rows; r++) {
      const isWall = r < rows && grid[r][c] === 1;
      const rightOpen = c === cols - 1 ? true : r < rows && grid[r][c + 1] === 0;
      const exposed = isWall && rightOpen;
      if (exposed && startR === -1) {
        startR = r;
      } else if (!exposed && startR !== -1) {
        segments.push({
          x1: (c + 1) * cellSize,
          y1: startR * cellSize,
          x2: (c + 1) * cellSize,
          y2: r * cellSize,
        });
        startR = -1;
      }
    }
  }

  return segments;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function gaussianNoise(stdDev: number): number {
  if (stdDev <= 0) return 0;
  const u1 = Math.max(1e-6, Math.random());
  const u2 = Math.random();
  return stdDev * Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function raySegmentIntersect(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  seg: WallSegment,
  maxDist: number
): number {
  const sx = seg.x2 - seg.x1;
  const sy = seg.y2 - seg.y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-9) return maxDist;

  const qpx = seg.x1 - ox;
  const qpy = seg.y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  if (t < 0 || t >= maxDist) return maxDist;

  const u = (qpx * dy - qpy * dx) / denom;
  if (u >= -1e-6 && u <= 1 + 1e-6) {
    return t;
  }
  return maxDist;
}

export function castLidar180(
  pose: RobotPose,
  segments: WallSegment[],
  followSide: 'left' | 'right',
  sensorNoise: boolean
): LidarSummary {
  const rays: LidarRay[] = [];
  const startAngle = -Math.PI / 2;
  const endAngle = Math.PI / 2;
  const step = (endAngle - startAngle) / (LIDAR_RAY_COUNT - 1);

  for (let i = 0; i < LIDAR_RAY_COUNT; i++) {
    const angleOffset = startAngle + i * step;
    const worldAngle = pose.theta + angleOffset;
    const dx = Math.cos(worldAngle);
    const dy = Math.sin(worldAngle);

    let minDist = LIDAR_MAX_RANGE;
    for (let s = 0; s < segments.length; s++) {
      const d = raySegmentIntersect(pose.x, pose.y, dx, dy, segments[s], minDist);
      if (d < minDist) {
        minDist = d;
      }
    }

    const hit = minDist < LIDAR_MAX_RANGE - 0.5;
    const noisyDist = hit && sensorNoise
      ? clamp(minDist + gaussianNoise(1.1), ROBOT_RADIUS * 0.5, LIDAR_MAX_RANGE)
      : minDist;

    rays.push({
      angleOffset,
      worldAngle,
      distance: noisyDist,
      hitX: pose.x + dx * noisyDist,
      hitY: pose.y + dy * noisyDist,
      hit,
    });
  }

  // Indices in 61-ray array:
  // 0 = -90° (Left), 15 = -45°, 30 = 0° (Front), 45 = +45°, 60 = +90° (Right)
  const idx90 = followSide === 'right' ? 60 : 0;
  const idx75 = followSide === 'right' ? 55 : 5;
  const idx45 = followSide === 'right' ? 45 : 15;

  const b = rays[idx90].distance;
  const b75 = rays[idx75].distance;
  const a = rays[idx45].distance;

  let sideAngleRad = 0;
  let sidePerpCenterDist = b;

  // Two-ray wall inclination geometry when both rays likely strike the same continuous wall
  if (a < b * 2.1 && b < LIDAR_MAX_RANGE * 0.92) {
    const sep = Math.PI / 4; // 45 degrees between 90° and 45° rays
    sideAngleRad = Math.atan2(a * Math.cos(sep) - b, a * Math.sin(sep));
    sideAngleRad = clamp(sideAngleRad, -Math.PI / 3, Math.PI / 3);
    sidePerpCenterDist = Math.min(b, b75 * Math.cos(Math.PI / 12)) * Math.cos(sideAngleRad);
  } else {
    // Near an outer corner opening: use closest side ray smoothly
    sidePerpCenterDist = Math.min(b, b75);
  }

  const sidePerpDist = Math.max(0, sidePerpCenterDist - ROBOT_RADIUS);

  // Front clearance cone: -15° to +15° (indices 25..35)
  let frontCenterDist = LIDAR_MAX_RANGE;
  for (let i = 25; i <= 35; i++) {
    if (rays[i].distance < frontCenterDist) {
      frontCenterDist = rays[i].distance;
    }
  }
  const frontClearance = Math.max(0, frontCenterDist - ROBOT_RADIUS);

  const sideRay = rays[idx90];
  const sideHitPoint: Point2D | null = sideRay.hit
    ? { x: sideRay.hitX, y: sideRay.hitY }
    : null;

  return {
    rays,
    sidePerpDist,
    sideAngleRad,
    frontClearance,
    sideHitPoint,
    frontAvoidanceActive: false,
  };
}

export function createInitialRobotState(
  spawn: RobotPose,
  segments: WallSegment[],
  motorConfig: MotorConfig,
  pidConfig: PidConfig
): RobotState {
  const lidar = castLidar180(spawn, segments, motorConfig.followSide, false);
  const error = clamp(pidConfig.setpoint - lidar.sidePerpDist, -60, 60);
  return {
    x: spawn.x,
    y: spawn.y,
    theta: spawn.theta,
    leftVel: 0,
    rightVel: 0,
    leftPwm: 0,
    rightPwm: 0,
    collided: false,
    collisionCount: 0,
    simTime: 0,
    distanceTraveled: 0,
    trail: [{ x: spawn.x, y: spawn.y, absError: Math.abs(error) }],
    lidar,
    pid: {
      error,
      pTerm: 0,
      iTerm: 0,
      dTerm: 0,
      output: 0,
      integral: 0,
    },
    status: 'idle',
  };
}

function resolveGridCollision(
  x: number,
  y: number,
  radius: number,
  grid: number[][],
  cellSize: number
): { x: number; y: number; collided: boolean } {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  let nx = x;
  let ny = y;
  let collided = false;

  const minC = Math.max(0, Math.floor((nx - radius) / cellSize) - 1);
  const maxC = Math.min(cols - 1, Math.floor((nx + radius) / cellSize) + 1);
  const minR = Math.max(0, Math.floor((ny - radius) / cellSize) - 1);
  const maxR = Math.min(rows - 1, Math.floor((ny + radius) / cellSize) + 1);

  for (let iter = 0; iter < 2; iter++) {
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (grid[r][c] !== 1) continue;
        const rx = c * cellSize;
        const ry = r * cellSize;
        const closestX = clamp(nx, rx, rx + cellSize);
        const closestY = clamp(ny, ry, ry + cellSize);
        const dx = nx - closestX;
        const dy = ny - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq < radius * radius) {
          collided = true;
          const dist = Math.sqrt(distSq);
          if (dist > 1e-6) {
            const overlap = radius - dist;
            nx += (dx / dist) * overlap;
            ny += (dy / dist) * overlap;
          } else {
            nx += radius * 0.5;
          }
        }
      }
    }
  }

  // Clamp inside world bounds
  nx = clamp(nx, radius, cols * cellSize - radius);
  ny = clamp(ny, radius, rows * cellSize - radius);
  return { x: nx, y: ny, collided };
}

export function stepSimulationPhysics(
  prev: RobotState,
  dt: number,
  grid: number[][],
  cellSize: number,
  segments: WallSegment[],
  pidConfig: PidConfig,
  motorConfig: MotorConfig,
  memory: PidRuntimeMemory,
  recordTrail: boolean
): RobotState {
  // 1. Scan 180° LiDAR from current pose
  const lidar = castLidar180(
    { x: prev.x, y: prev.y, theta: prev.theta },
    segments,
    motorConfig.followSide,
    motorConfig.sensorNoise
  );

  // 2. Compute wall-following error e(t) = setpoint - measured_distance
  // Clamp error magnitude when passing open spaces so outer turns stay smooth
  const rawError = pidConfig.setpoint - lidar.sidePerpDist;
  const error = clamp(rawError, -48, 48);

  // 3. PID Controller calculation with anti-windup and gentle derivative smoothing
  const pTerm = pidConfig.kp * error;

  // Front obstacle & 90° inner corner avoidance using 180° LiDAR front cone
  const cornerTriggerDist = Math.max(22, pidConfig.setpoint + 10);
  const urgency =
    lidar.frontClearance < cornerTriggerDist
      ? clamp((cornerTriggerDist - lidar.frontClearance) / cornerTriggerDist, 0, 1)
      : 0;

  if (urgency > 0.25 || prev.collided) {
    // Prevent integral windup while pivoting at a corner or touching a wall
    memory.integral *= 0.97;
  } else {
    memory.integral = clamp(
      memory.integral + error * dt,
      -pidConfig.antiWindupLimit,
      pidConfig.antiWindupLimit
    );
  }
  const iTerm = pidConfig.ki * memory.integral;

  let rawDeriv = 0;
  if (memory.hasPrev) {
    // Cap derivative to physically possible wall-approach velocity (prevents huge spikes at open corners)
    rawDeriv = clamp((error - memory.prevError) / dt, -180, 180);
  }
  memory.prevError = error;
  memory.hasPrev = true;

  const alpha = motorConfig.sensorNoise ? 0.25 : 0.55;
  memory.filteredDerivative =
    alpha * rawDeriv + (1 - alpha) * memory.filteredDerivative;
  const dTerm = pidConfig.kd * memory.filteredDerivative;

  const pidOutput = pTerm + iTerm + dTerm;

  let frontTurnAssist = 0;
  let speedScale = 1.0;

  if (urgency > 0) {
    lidar.frontAvoidanceActive = true;
    // Slow down smoothly for tight corners while retaining enough motion/pivot to never stall
    speedScale = clamp(1.0 - urgency * 0.92, 0.08, 1.0);
    const pivotPower = Math.max(85, motorConfig.baseSpeed * 1.2 + 45);
    frontTurnAssist = urgency * pivotPower;
  }

  // 4. Anti-stall escape recovery if robot gets pinned or oscillates in place at a corner
  let targetLeft: number;
  let targetRight: number;

  if (memory.escapeTimer > 0) {
    memory.escapeTimer = Math.max(0, memory.escapeTimer - dt);
    const rev = -Math.max(32, motorConfig.baseSpeed * 0.5);
    const spin = memory.escapeDir * Math.max(55, motorConfig.baseSpeed * 0.75);
    targetLeft = rev - spin;
    targetRight = rev + spin;
  } else {
    // 5. Differential-drive motor mixer
    // Give front obstacle avoidance full authority when wall ahead is close (urgency >= 0.67)
    const effectiveBase =
      prev.collided && lidar.frontClearance < 8
        ? -18
        : motorConfig.baseSpeed * speedScale;
    const pidAuthority = Math.max(0, 1.0 - urgency * 1.5);
    const steeringEffort = pidOutput * pidAuthority + frontTurnAssist;

    if (motorConfig.followSide === 'right') {
      targetLeft = effectiveBase - steeringEffort + motorConfig.motorTrim * 0.5;
      targetRight = effectiveBase + steeringEffort - motorConfig.motorTrim * 0.5;
    } else {
      targetLeft = effectiveBase + steeringEffort + motorConfig.motorTrim * 0.5;
      targetRight = effectiveBase - steeringEffort - motorConfig.motorTrim * 0.5;
    }
  }

  const leftVel = clamp(targetLeft, -motorConfig.maxSpeed, motorConfig.maxSpeed);
  const rightVel = clamp(targetRight, -motorConfig.maxSpeed, motorConfig.maxSpeed);

  // 6. Integrate differential-drive kinematics
  const linearVel = (leftVel + rightVel) * 0.5;
  const angularVel = (leftVel - rightVel) / WHEEL_BASE;

  const midTheta = prev.theta + angularVel * dt * 0.5;
  const nextX = prev.x + linearVel * Math.cos(midTheta) * dt;
  const nextY = prev.y + linearVel * Math.sin(midTheta) * dt;
  const nextTheta = prev.theta + angularVel * dt;

  // 7. Collision resolution
  const resolved = resolveGridCollision(nextX, nextY, ROBOT_RADIUS, grid, cellSize);
  const stepDist = Math.hypot(resolved.x - prev.x, resolved.y - prev.y);

  // Jitter-proof net-displacement watchdog:
  // If robot has neither translated >= 8 cm nor rotated >= 0.42 rad (~24°) over 0.55s, escape!
  if (!memory.hasAnchor) {
    memory.anchorX = resolved.x;
    memory.anchorY = resolved.y;
    memory.anchorTheta = nextTheta;
    memory.anchorTime = prev.simTime;
    memory.hasAnchor = true;
  } else if (memory.escapeTimer <= 0 && motorConfig.baseSpeed > 5) {
    const netMove = Math.hypot(
      resolved.x - memory.anchorX,
      resolved.y - memory.anchorY
    );
    const netTurn = Math.abs(nextTheta - memory.anchorTheta);
    if (netMove >= 8 || netTurn >= 0.42) {
      memory.anchorX = resolved.x;
      memory.anchorY = resolved.y;
      memory.anchorTheta = nextTheta;
      memory.anchorTime = prev.simTime;
    } else if (prev.simTime - memory.anchorTime >= 0.55) {
      let leftSum = 0;
      let rightSum = 0;
      for (let i = 0; i <= 20; i++) leftSum += lidar.rays[i].distance;
      for (let i = 40; i <= 60; i++) rightSum += lidar.rays[i].distance;
      memory.escapeDir = leftSum >= rightSum ? 1 : -1;
      memory.escapeTimer = 0.45;
      memory.anchorX = resolved.x;
      memory.anchorY = resolved.y;
      memory.anchorTheta = nextTheta;
      memory.anchorTime = prev.simTime;
    }
  } else {
    memory.anchorX = resolved.x;
    memory.anchorY = resolved.y;
    memory.anchorTheta = nextTheta;
    memory.anchorTime = prev.simTime;
  }

  // Track recent errors to detect oscillation cleanly
  memory.recentErrors.push(error);
  if (memory.recentErrors.length > 90) {
    memory.recentErrors.shift();
  }
  let zeroCrossings = 0;
  let maxRecentAbs = 0;
  for (let i = 1; i < memory.recentErrors.length; i++) {
    const a = memory.recentErrors[i - 1];
    const b = memory.recentErrors[i];
    if ((a > 1.2 && b < -1.2) || (a < -1.2 && b > 1.2)) {
      zeroCrossings++;
    }
    if (Math.abs(b) > maxRecentAbs) maxRecentAbs = Math.abs(b);
  }

  let status: RobotState['status'] = 'nominal';
  if (resolved.collided) {
    status = 'collided';
  } else if (lidar.frontAvoidanceActive) {
    status = 'cornering';
  } else if (zeroCrossings >= 4 && maxRecentAbs > 2.5) {
    status = 'oscillating';
  }

  const nextTrail = prev.trail.slice();
  if (recordTrail) {
    const last = nextTrail[nextTrail.length - 1];
    if (!last || Math.hypot(resolved.x - last.x, resolved.y - last.y) >= 4.5) {
      nextTrail.push({
        x: resolved.x,
        y: resolved.y,
        absError: Math.abs(rawError),
      });
      if (nextTrail.length > MAX_TRAIL_POINTS) {
        nextTrail.shift();
      }
    }
  }

  const pidTerms: PidDebugTerms = {
    error: rawError,
    pTerm,
    iTerm,
    dTerm,
    output: pidOutput,
    integral: memory.integral,
  };

  return {
    x: resolved.x,
    y: resolved.y,
    theta: nextTheta,
    leftVel,
    rightVel,
    leftPwm: clamp((leftVel / MAX_POSSIBLE_SPEED) * 100, -100, 100),
    rightPwm: clamp((rightVel / MAX_POSSIBLE_SPEED) * 100, -100, 100),
    collided: resolved.collided,
    collisionCount: prev.collisionCount + (resolved.collided && !prev.collided ? 1 : 0),
    simTime: prev.simTime + dt,
    distanceTraveled: prev.distanceTraveled + stepDist,
    trail: nextTrail,
    lidar,
    pid: pidTerms,
    status,
  };
}
