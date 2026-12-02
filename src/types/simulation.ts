export type Language = 'id' | 'en';
export type WallSide = 'left' | 'right';
export type WorkspaceMode = 'simulate' | 'edit';
export type EditorTool = 'draw' | 'erase' | 'spawn';

export interface PidConfig {
  kp: number;
  ki: number;
  kd: number;
  setpoint: number; // cm from robot body perimeter to wall
  antiWindupLimit: number;
}

export interface MotorConfig {
  baseSpeed: number; // cm/s (15..140)
  maxSpeed: number; // cm/s cap (40..150)
  followSide: WallSide;
  sensorNoise: boolean;
  motorTrim: number; // slight drift bias -10..10 cm/s to demonstrate Ki compensation
}

export interface LayerVisibility {
  showLidar: boolean;
  showTrail: boolean;
  showWallVectors: boolean;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface WallSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface LidarRay {
  angleOffset: number; // radians relative to robot heading (-PI/2 .. +PI/2)
  worldAngle: number;
  distance: number; // cm from robot center to hit
  hitX: number;
  hitY: number;
  hit: boolean;
}

export interface LidarSummary {
  rays: LidarRay[];
  sidePerpDist: number; // cm from robot perimeter to followed wall
  sideAngleRad: number; // estimated wall inclination relative to robot
  frontClearance: number; // cm from robot front bumper to nearest ahead obstacle
  sideHitPoint: Point2D | null;
  frontAvoidanceActive: boolean;
}

export interface PidDebugTerms {
  error: number;
  pTerm: number;
  iTerm: number;
  dTerm: number;
  output: number;
  integral: number;
}

export interface RobotPose {
  x: number;
  y: number;
  theta: number; // radians
}

export interface RobotState extends RobotPose {
  leftVel: number; // cm/s
  rightVel: number; // cm/s
  leftPwm: number; // -100..100 %
  rightPwm: number; // -100..100 %
  collided: boolean;
  collisionCount: number;
  simTime: number; // seconds
  distanceTraveled: number; // cm
  trail: Array<{ x: number; y: number; absError: number }>;
  lidar: LidarSummary;
  pid: PidDebugTerms;
  status: 'idle' | 'nominal' | 'oscillating' | 'cornering' | 'collided';
}

export interface TelemetrySample {
  time: number;
  error: number;
  pTerm: number;
  iTerm: number;
  dTerm: number;
  output: number;
  leftPwm: number;
  rightPwm: number;
}

export interface MazePreset {
  id: string;
  nameId: string;
  nameEn: string;
  descriptionId: string;
  descriptionEn: string;
  cols: number;
  rows: number;
  cellSize: number;
  grid: number[][]; // 1 = solid wall, 0 = corridor
  spawn: RobotPose;
  recommendedSide: WallSide;
}

export interface SavedCustomMaze {
  id: string;
  name: string;
  cols: number;
  rows: number;
  cellSize: number;
  grid: number[][];
  spawn: RobotPose;
  recommendedSide: WallSide;
  updatedAt: number;
}

export interface PidPreset {
  id: string;
  labelId: string;
  labelEn: string;
  kp: number;
  ki: number;
  kd: number;
}
