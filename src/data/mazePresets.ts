import { MazePreset, PidPreset } from '../types/simulation';

export const MAZE_COLS = 26;
export const MAZE_ROWS = 18;
export const MAZE_CELL_SIZE = 36; // 1 px = 1 cm -> 936 x 648 cm arena

function parseAsciiGrid(lines: string[]): number[][] {
  return lines.map((line) =>
    line.split('').map((ch) => (ch === '#' ? 1 : 0))
  );
}

export function createBlankArenaGrid(): number[][] {
  const grid: number[][] = [];
  for (let r = 0; r < MAZE_ROWS; r++) {
    const row: number[] = [];
    for (let c = 0; c < MAZE_COLS; c++) {
      const isBorder =
        r === 0 || r === MAZE_ROWS - 1 || c === 0 || c === MAZE_COLS - 1;
      row.push(isBorder ? 1 : 0);
    }
    grid.push(row);
  }
  return grid;
}

export const MAZE_PRESETS: MazePreset[] = [
  {
    id: 's-corridor',
    nameId: 'Koridor S & Tikungan Klasik',
    nameEn: 'Classic S-Corridor & Turns',
    descriptionId:
      'Lintasan berliku 3-sel dengan belokan kanan dan kiri bergantian untuk mengamati osilasi serta peredaman Kd.',
    descriptionEn:
      'Winding 3-cell corridor with alternating left and right bends ideal for observing oscillation and Kd damping.',
    cols: MAZE_COLS,
    rows: MAZE_ROWS,
    cellSize: MAZE_CELL_SIZE,
    recommendedSide: 'right',
    spawn: {
      x: 3.5 * MAZE_CELL_SIZE,
      y: 15.8 * MAZE_CELL_SIZE,
      theta: 0,
    },
    grid: parseAsciiGrid([
      '##########################',
      '#........................#',
      '#........................#',
      '#........................#',
      '#...#####........#####...#',
      '#...#####........#####...#',
      '#...##..............##...#',
      '#...##......##......##...#',
      '#...........##...........#',
      '#...........##...........#',
      '#...##......##......##...#',
      '#...##..............##...#',
      '#...#####........#####...#',
      '#...#####........#####...#',
      '#........................#',
      '#........................#',
      '#........................#',
      '##########################',
    ]),
  },
  {
    id: 'spiral-90',
    nameId: 'Labirin Spiral 90°',
    nameEn: '90° Spiral Labyrinth',
    descriptionId:
      'Koridor spiral berjenjang yang menguji kestabilan LiDAR 180° saat memasuki tikungan dalam 90° berulang kali.',
    descriptionEn:
      'Stepped spiral corridor testing 180° LiDAR stability across repeated 90° inside corners.',
    cols: MAZE_COLS,
    rows: MAZE_ROWS,
    cellSize: MAZE_CELL_SIZE,
    recommendedSide: 'right',
    spawn: {
      x: 16.0 * MAZE_CELL_SIZE,
      y: 13.5 * MAZE_CELL_SIZE,
      theta: Math.PI,
    },
    grid: parseAsciiGrid([
      '##########################',
      '#........................#',
      '#........................#',
      '#...##################...#',
      '#...#................#...#',
      '#...#................#...#',
      '#...#...##########...#...#',
      '#...#...#........#...#...#',
      '#...#...#........#...#...#',
      '#...#...#............#...#',
      '#...#...#............#...#',
      '#...#...##############...#',
      '#...#....................#',
      '#...#....................#',
      '#...#....................#',
      '#........................#',
      '#........................#',
      '##########################',
    ]),
  },
  {
    id: 'narrow-chicane',
    nameId: 'Chicane & Slalom Sempit',
    nameEn: 'Narrow Chicane & Slalom',
    descriptionId:
      'Lorong slalom sempit yang cepat mengungkap efek overshoot ketika nilai Kp terlalu tinggi.',
    descriptionEn:
      'Tight slalom corridor that quickly exposes overshoot when Kp is tuned too aggressively.',
    cols: MAZE_COLS,
    rows: MAZE_ROWS,
    cellSize: MAZE_CELL_SIZE,
    recommendedSide: 'right',
    spawn: {
      x: 2.5 * MAZE_CELL_SIZE,
      y: 15.8 * MAZE_CELL_SIZE,
      theta: 0,
    },
    grid: parseAsciiGrid([
      '##########################',
      '#........................#',
      '#........................#',
      '#......##........##......#',
      '#......##........##......#',
      '#......##........##......#',
      '#...#..##...##...##..#...#',
      '#...#..##...##...##..#...#',
      '#...#.......##.......#...#',
      '#...#.......##.......#...#',
      '#...#..##...##...##..#...#',
      '#...#..##...##...##..#...#',
      '#......##........##......#',
      '#......##........##......#',
      '#......##........##......#',
      '#........................#',
      '#........................#',
      '##########################',
    ]),
  },
  {
    id: 'branch-deadend',
    nameId: 'Labirin Cabang & Buntu',
    nameEn: 'Forks & Dead-End Maze',
    descriptionId:
      'Arena dengan lorong buntu untuk menguji deteksi halangan depan LiDAR 180° dan manuver putar balik.',
    descriptionEn:
      'Arena with dead-end pockets to test 180° LiDAR front obstacle avoidance and U-turn recovery.',
    cols: MAZE_COLS,
    rows: MAZE_ROWS,
    cellSize: MAZE_CELL_SIZE,
    recommendedSide: 'right',
    spawn: {
      x: 3.0 * MAZE_CELL_SIZE,
      y: 15.8 * MAZE_CELL_SIZE,
      theta: 0,
    },
    grid: parseAsciiGrid([
      '##########################',
      '#...........##...........#',
      '#...........##...........#',
      '#...#####...##...#####...#',
      '#...##...............#...#',
      '#...##...............#...#',
      '#...##...########....#...#',
      '#........##....##........#',
      '#........##....##........#',
      '#...##.........##....#...#',
      '#...##.........##....#...#',
      '#...#########..##....#...#',
      '#..........##........#...#',
      '#..........##........#...#',
      '#...#####..##...######...#',
      '#........................#',
      '#........................#',
      '##########################',
    ]),
  },
  {
    id: 'open-perimeter',
    nameId: 'Arena Terbuka (Siap Edit)',
    nameEn: 'Open Perimeter (Sandbox)',
    descriptionId:
      'Arena perimeter kosong untuk menggambar pola dinding labirin Anda sendiri dari awal.',
    descriptionEn:
      'Blank perimeter arena ready for drawing your own custom maze walls from scratch.',
    cols: MAZE_COLS,
    rows: MAZE_ROWS,
    cellSize: MAZE_CELL_SIZE,
    recommendedSide: 'right',
    spawn: {
      x: 4.0 * MAZE_CELL_SIZE,
      y: 15.8 * MAZE_CELL_SIZE,
      theta: 0,
    },
    grid: createBlankArenaGrid(),
  },
];

export const PID_PRESETS: PidPreset[] = [
  {
    id: 'optimal',
    labelId: 'Optimal',
    labelEn: 'Optimal',
    kp: 1.45,
    ki: 0.12,
    kd: 0.48,
  },
  {
    id: 'p-only',
    labelId: 'Hanya P (Osilasi)',
    labelEn: 'P-Only (Oscillate)',
    kp: 2.15,
    ki: 0.0,
    kd: 0.0,
  },
  {
    id: 'overdamped',
    labelId: 'Teredam Kuat',
    labelEn: 'Overdamped',
    kp: 0.7,
    ki: 0.03,
    kd: 1.45,
  },
  {
    id: 'aggressive',
    labelId: 'Agresif',
    labelEn: 'Aggressive',
    kp: 3.2,
    ki: 0.35,
    kd: 0.25,
  },
];
