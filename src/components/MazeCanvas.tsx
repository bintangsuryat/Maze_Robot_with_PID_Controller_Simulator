import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Crosshair,
  Eraser,
  Eye,
  Pencil,
  RotateCw,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';
import { MAZE_PRESETS } from '../data/mazePresets';
import { ROBOT_RADIUS } from '../engine/simulationEngine';
import { Translations } from '../i18n/translations';
import {
  EditorTool,
  LayerVisibility,
  Language,
  RobotPose,
  RobotState,
  SavedCustomMaze,
  WallSide,
  WorkspaceMode,
} from '../types/simulation';

interface MazeCanvasProps {
  grid: number[][];
  cellSize: number;
  spawn: RobotPose;
  robot: RobotState;
  followSide: WallSide;
  setpoint: number;
  selectedPresetId: string;
  customMazes: SavedCustomMaze[];
  isCustomEdited: boolean;
  workspaceMode: WorkspaceMode;
  editorTool: EditorTool;
  layers: LayerVisibility;
  lang: Language;
  t: Translations;
  onSelectPreset: (presetId: string) => void;
  onChangeMode: (mode: WorkspaceMode) => void;
  onChangeEditorTool: (tool: EditorTool) => void;
  onEditCell: (row: number, col: number, value: 0 | 1) => void;
  onMoveSpawn: (pose: RobotPose) => void;
  onClearInterior: () => void;
  onRestorePreset: () => void;
  onSaveCustomMaze: (name: string) => void;
  onDeleteCustomMaze: (id: string) => void;
  onToggleLayer: (key: keyof LayerVisibility) => void;
}

export const MazeCanvas: React.FC<MazeCanvasProps> = ({
  grid,
  cellSize,
  spawn,
  robot,
  followSide,
  setpoint,
  selectedPresetId,
  customMazes,
  isCustomEdited,
  workspaceMode,
  editorTool,
  layers,
  lang,
  t,
  onSelectPreset,
  onChangeMode,
  onChangeEditorTool,
  onEditCell,
  onMoveSpawn,
  onClearInterior,
  onRestorePreset,
  onSaveCustomMaze,
  onDeleteCustomMaze,
  onToggleLayer,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverCell, setHoverCell] = useState<{ row: number; col: number } | null>(
    null
  );
  const [customName, setCustomName] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const isDrawingRef = useRef(false);
  const lastCellKeyRef = useRef<string | null>(null);

  const isSelectedCustom = selectedPresetId.startsWith('custom:');

  useEffect(() => {
    if (isSelectedCustom) {
      const found = customMazes.find((m) => m.id === selectedPresetId);
      if (found) {
        setCustomName(found.name);
      }
    }
  }, [customMazes, isSelectedCustom, selectedPresetId]);

  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const worldWidth = cols * cellSize;
  const worldHeight = rows * cellSize;

  const getCellFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const scaleX = worldWidth / rect.width;
      const scaleY = worldHeight / rect.height;
      const wx = (clientX - rect.left) * scaleX;
      const wy = (clientY - rect.top) * scaleY;
      const col = Math.floor(wx / cellSize);
      const row = Math.floor(wy / cellSize);
      if (row < 0 || row >= rows || col < 0 || col >= cols) return null;
      return { row, col, wx, wy };
    },
    [cellSize, cols, rows, worldHeight, worldWidth]
  );

  const applyEditorAction = useCallback(
    (clientX: number, clientY: number) => {
      const hit = getCellFromPointer(clientX, clientY);
      if (!hit) return;
      const key = `${hit.row},${hit.col}`;
      if (editorTool === 'spawn') {
        if (grid[hit.row][hit.col] === 0) {
          onMoveSpawn({
            x: (hit.col + 0.5) * cellSize,
            y: (hit.row + 0.5) * cellSize,
            theta: spawn.theta,
          });
        }
        return;
      }

      if (lastCellKeyRef.current === key) return;
      lastCellKeyRef.current = key;

      const isBorder =
        hit.row === 0 ||
        hit.row === rows - 1 ||
        hit.col === 0 ||
        hit.col === cols - 1;
      if (isBorder) return;

      if (editorTool === 'draw') {
        const spawnCol = Math.floor(spawn.x / cellSize);
        const spawnRow = Math.floor(spawn.y / cellSize);
        if (hit.row === spawnRow && hit.col === spawnCol) return;
        onEditCell(hit.row, hit.col, 1);
      } else if (editorTool === 'erase') {
        onEditCell(hit.row, hit.col, 0);
      }
    },
    [
      cellSize,
      cols,
      editorTool,
      getCellFromPointer,
      grid,
      onEditCell,
      onMoveSpawn,
      rows,
      spawn.theta,
      spawn.x,
      spawn.y,
    ]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (workspaceMode !== 'edit') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastCellKeyRef.current = null;
    applyEditorAction(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (workspaceMode !== 'edit') {
      if (hoverCell) setHoverCell(null);
      return;
    }
    const hit = getCellFromPointer(e.clientX, e.clientY);
    setHoverCell(hit ? { row: hit.row, col: hit.col } : null);
    if (isDrawingRef.current) {
      applyEditorAction(e.clientX, e.clientY);
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastCellKeyRef.current = null;
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    onSaveCustomMaze(trimmed);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  // High-DPI OXI Hardware Dark Canvas Rendering
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const displayW = canvas.clientWidth;
    const displayH = canvas.clientHeight;
    if (displayW === 0 || displayH === 0) return;

    const targetW = Math.round(displayW * dpr);
    const targetH = Math.round(displayH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const scale = displayW / worldWidth;

    ctx.save();
    ctx.scale(dpr * scale, dpr * scale);

    // 1. Deep OLED Matte Black Arena Floor & Precision Grid
    ctx.fillStyle = '#08080A';
    ctx.fillRect(0, 0, worldWidth, worldHeight);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 0; c <= cols; c++) {
      const x = c * cellSize;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, worldHeight);
    }
    for (let r = 0; r <= rows; r++) {
      const y = r * cellSize;
      ctx.moveTo(0, y);
      ctx.lineTo(worldWidth, y);
    }
    ctx.stroke();

    // 2. Anodized Hardware Pad Walls
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== 1) continue;
        const x = c * cellSize;
        const y = r * cellSize;
        ctx.fillStyle = '#18181D';
        ctx.fillRect(x, y, cellSize, cellSize);

        ctx.strokeStyle = '#2F2F39';
        ctx.lineWidth = 0.9;
        ctx.strokeRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.fillRect(x + 5, y + 5, cellSize - 10, cellSize - 10);
      }
    }

    // 3. Editor Hover Preview
    if (workspaceMode === 'edit' && hoverCell) {
      const { row, col } = hoverCell;
      const isBorder =
        row === 0 || row === rows - 1 || col === 0 || col === cols - 1;
      const x = col * cellSize;
      const y = row * cellSize;

      if (editorTool === 'spawn') {
        if (grid[row][col] === 0) {
          ctx.fillStyle = 'rgba(20, 241, 217, 0.2)';
          ctx.strokeStyle = '#14F1D9';
          ctx.lineWidth = 2;
          ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
          ctx.strokeRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
        }
      } else if (!isBorder) {
        const isErase = editorTool === 'erase';
        ctx.fillStyle = isErase
          ? 'rgba(244, 63, 94, 0.24)'
          : 'rgba(20, 241, 217, 0.20)';
        ctx.strokeStyle = isErase ? '#F43F5E' : '#14F1D9';
        ctx.lineWidth = 2;
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
        ctx.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
      }
    }

    // 4. Trajectory Path Trail
    if (layers.showTrail && robot.trail.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < robot.trail.length; i++) {
        const p0 = robot.trail[i - 1];
        const p1 = robot.trail[i];
        const alpha = 0.2 + 0.75 * (i / robot.trail.length);
        const err = p1.absError;
        ctx.strokeStyle =
          err > 10
            ? `rgba(245, 158, 11, ${alpha})`
            : `rgba(20, 241, 217, ${alpha})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }

    // 5. 180° LiDAR Scanner Fan & Hit Points
    if (layers.showLidar && robot.lidar.rays.length > 0) {
      const rays = robot.lidar.rays;

      ctx.beginPath();
      ctx.moveTo(robot.x, robot.y);
      for (let i = 0; i < rays.length; i++) {
        ctx.lineTo(rays[i].hitX, rays[i].hitY);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(20, 241, 217, 0.08)';
      ctx.fill();

      for (let i = 0; i < rays.length; i++) {
        const r = rays[i];
        const isSideRef =
          (followSide === 'right' && (i === 60 || i === 45)) ||
          (followSide === 'left' && (i === 0 || i === 15));
        const isFrontCone = i >= 24 && i <= 36;
        const nearWall = r.distance < ROBOT_RADIUS + 26;

        if (isSideRef) {
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
          ctx.lineWidth = 1.6;
        } else if (nearWall && isFrontCone) {
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
          ctx.lineWidth = 1.1;
        } else if (i % 2 === 0) {
          ctx.strokeStyle = 'rgba(20, 241, 217, 0.24)';
          ctx.lineWidth = 0.8;
        } else {
          continue;
        }

        ctx.beginPath();
        ctx.moveTo(robot.x, robot.y);
        ctx.lineTo(r.hitX, r.hitY);
        ctx.stroke();

        if (r.hit && (i % 2 === 0 || isSideRef)) {
          ctx.fillStyle = isSideRef
            ? '#34D399'
            : nearWall && isFrontCone
            ? '#F43F5E'
            : '#14F1D9';
          ctx.beginPath();
          ctx.arc(r.hitX, r.hitY, isSideRef ? 3.2 : 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 6. Setpoint & Perpendicular Wall Distance Vector Overlay
    if (layers.showWallVectors) {
      const sideSign = followSide === 'right' ? 1 : -1;
      const perpAngle = robot.theta + sideSign * (Math.PI / 2);
      const targetCenterDist = ROBOT_RADIUS + setpoint;
      const targetX = robot.x + Math.cos(perpAngle) * targetCenterDist;
      const targetY = robot.y + Math.sin(perpAngle) * targetCenterDist;

      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.92)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(
        robot.x + Math.cos(perpAngle) * ROBOT_RADIUS,
        robot.y + Math.sin(perpAngle) * ROBOT_RADIUS
      );
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      const tx = Math.cos(robot.theta) * 9;
      const ty = Math.sin(robot.theta) * 9;
      ctx.beginPath();
      ctx.moveTo(targetX - tx, targetY - ty);
      ctx.lineTo(targetX + tx, targetY + ty);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Spawn Ghost Marker
    if (
      workspaceMode === 'edit' ||
      Math.hypot(robot.x - spawn.x, robot.y - spawn.y) > 12
    ) {
      ctx.save();
      ctx.translate(spawn.x, spawn.y);
      ctx.rotate(spawn.theta);
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, ROBOT_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ROBOT_RADIUS + 5, 0);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Differential-Drive Robot Model with 180° LiDAR Turret
    ctx.save();
    ctx.translate(robot.x, robot.y);
    ctx.rotate(robot.theta);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.arc(1.5, 2, ROBOT_RADIUS + 0.5, 0, Math.PI * 2);
    ctx.fill();

    const wheelW = 12;
    const wheelH = 4.2;
    const drawWheel = (yOffset: number, pwm: number) => {
      ctx.fillStyle = '#09090C';
      ctx.strokeStyle =
        Math.abs(pwm) > 5
          ? pwm > 0
            ? '#14F1D9'
            : '#F59E0B'
          : '#52525B';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-wheelW / 2, yOffset - wheelH / 2, wheelW, wheelH, 1.5);
      ctx.fill();
      ctx.stroke();
    };

    drawWheel(-ROBOT_RADIUS + 0.5, robot.leftPwm);
    drawWheel(ROBOT_RADIUS - 0.5, robot.rightPwm);

    ctx.fillStyle = robot.collided ? '#4C0519' : '#18181D';
    ctx.strokeStyle = robot.collided
      ? '#F43F5E'
      : robot.lidar.frontAvoidanceActive
      ? '#F59E0B'
      : '#14F1D9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, ROBOT_RADIUS - 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = robot.collided ? '#F43F5E' : '#FAFAFA';
    ctx.beginPath();
    ctx.moveTo(ROBOT_RADIUS - 2, 0);
    ctx.lineTo(3, -5.5);
    ctx.lineTo(5, 0);
    ctx.lineTo(3, 5.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.arc(-1, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#14F1D9';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-1, 0, 5.2, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }, [
    cellSize,
    cols,
    editorTool,
    followSide,
    grid,
    hoverCell,
    layers.showLidar,
    layers.showTrail,
    layers.showWallVectors,
    robot,
    rows,
    setpoint,
    spawn.theta,
    spawn.x,
    spawn.y,
    workspaceMode,
    worldHeight,
    worldWidth,
  ]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      drawCanvas();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [drawCanvas]);

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
  };

  return (
    <section
      id="arena-section"
      className="flex flex-col rounded-xl border border-[#24242B] bg-[#111114] overflow-hidden"
    >
      {/* Top Canvas Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24242B] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="maze-preset-select"
              className="text-xs font-medium text-zinc-400 whitespace-nowrap"
            >
              {t.mazePresetLabel}
            </label>
            <select
              id="maze-preset-select"
              value={selectedPresetId}
              onChange={(e) => onSelectPreset(e.target.value)}
              className="rounded-lg border border-[#2A2A32] bg-[#0B0B0E] px-2.5 py-1.5 text-xs font-medium text-zinc-100 focus:border-[#14F1D9] focus:outline-none"
            >
              <optgroup label={t.presetGroupDefault}>
                {MAZE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {lang === 'id' ? preset.nameId : preset.nameEn}
                    {preset.id === selectedPresetId && isCustomEdited ? ' *' : ''}
                  </option>
                ))}
              </optgroup>
              {customMazes.length > 0 && (
                <optgroup label={t.presetGroupCustom}>
                  {customMazes.map((cm) => (
                    <option key={cm.id} value={cm.id}>
                      {cm.name}
                      {cm.id === selectedPresetId && isCustomEdited ? ' *' : ''}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="flex items-center rounded-lg border border-[#24242B] bg-[#0B0B0E] p-0.5">
            <button
              type="button"
              onClick={() => onChangeMode('simulate')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                workspaceMode === 'simulate'
                  ? 'bg-[#1D1D24] text-[#14F1D9]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.modeSimulate}
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('edit')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                workspaceMode === 'edit'
                  ? 'bg-[#1D1D24] text-[#14F1D9]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.modeEdit}
            </button>
          </div>
        </div>

        {/* Layer Visibility Toggles */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Eye className="mr-1 h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
          {(
            [
              { key: 'showLidar', label: t.layerLidar },
              { key: 'showTrail', label: t.layerTrail },
              { key: 'showWallVectors', label: t.layerVectors },
            ] as const
          ).map((item) => {
            const active = layers[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggleLayer(item.key)}
                aria-pressed={active}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#14F1D9]/40 bg-[#14F1D9]/10 text-[#14F1D9]'
                    : 'border-[#24242B] bg-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Wall Editor & Custom Save Bar */}
      {workspaceMode === 'edit' && (
        <div className="flex flex-col gap-2.5 border-b border-[#24242B] bg-[#0B0B0E] px-4 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChangeEditorTool('draw')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  editorTool === 'draw'
                    ? 'bg-[#14F1D9] text-[#070709]'
                    : 'border border-[#2A2A32] bg-[#141418] text-zinc-200 hover:bg-[#1D1D24]'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                {t.toolDraw}
              </button>
              <button
                type="button"
                onClick={() => onChangeEditorTool('erase')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  editorTool === 'erase'
                    ? 'bg-rose-500 text-white'
                    : 'border border-[#2A2A32] bg-[#141418] text-zinc-200 hover:bg-[#1D1D24]'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                {t.toolErase}
              </button>
              <button
                type="button"
                onClick={() => onChangeEditorTool('spawn')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  editorTool === 'spawn'
                    ? 'bg-emerald-400 text-[#070709]'
                    : 'border border-[#2A2A32] bg-[#141418] text-zinc-200 hover:bg-[#1D1D24]'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                {t.toolSpawn}
              </button>
              <button
                type="button"
                onClick={() =>
                  onMoveSpawn({
                    x: spawn.x,
                    y: spawn.y,
                    theta: spawn.theta + Math.PI / 4,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2A2A32] bg-[#141418] px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-[#1D1D24] whitespace-nowrap shrink-0"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.rotateSpawn}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onClearInterior}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2A2A32] bg-[#141418] px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-[#1D1D24] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.clearInterior}
              </button>
              <button
                type="button"
                onClick={onRestorePreset}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2A2A32] bg-[#141418] px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-[#1D1D24] whitespace-nowrap shrink-0"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.restorePreset}
              </button>
            </div>
          </div>

          {/* Save Custom Maze Form */}
          <form
            onSubmit={handleSaveSubmit}
            className="flex flex-wrap items-center gap-2 border-t border-[#1D1D24] pt-2"
          >
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={t.customNamePlaceholder}
              maxLength={40}
              aria-label={t.customNamePlaceholder}
              className="min-w-[200px] flex-1 sm:max-w-xs rounded-md border border-[#2A2A32] bg-[#141418] px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#14F1D9] focus:outline-none"
            />
            <button
              type="submit"
              disabled={customName.trim().length === 0}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#14F1D9] px-3 py-1.5 text-xs font-semibold text-[#070709] hover:bg-[#4FF8E5] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              {justSaved ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {justSaved ? t.savedNotice : t.saveCustomMaze}
            </button>
            {isSelectedCustom && (
              <button
                type="button"
                onClick={() => {
                  onDeleteCustomMaze(selectedPresetId);
                  setCustomName('');
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/20 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.deleteCustomMaze}
              </button>
            )}
          </form>
        </div>
      )}

      {/* Interactive Arena Stage */}
      <div
        ref={containerRef}
        className="relative flex w-full items-center justify-center bg-[#070709] p-2 sm:p-3"
      >
        <div
          className="relative w-full max-w-[960px] overflow-hidden rounded-lg border border-[#24242B]"
          style={{ aspectRatio: `${worldWidth} / ${worldHeight}` }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => {
              setHoverCell(null);
              handlePointerUp();
            }}
            className={`block h-full w-full touch-none ${
              workspaceMode === 'edit' ? 'cursor-crosshair' : 'cursor-default'
            }`}
          />
        </div>
      </div>

      {/* Clean Unboxed Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#24242B] px-4 py-2 text-xs text-zinc-400">
        <span>
          {workspaceMode === 'edit'
            ? editorTool === 'spawn'
              ? t.spawnHint
              : t.editorHint
            : t.lidarReadout}
        </span>

        <div className="flex flex-wrap items-center gap-2.5 font-mono tabular-nums text-zinc-300">
          <span>
            {t.wallDistLabel}:{' '}
            <strong className="font-semibold text-zinc-50">
              {robot.lidar.sidePerpDist.toFixed(1)} cm
            </strong>
          </span>
          <span aria-hidden="true" className="text-zinc-700">
            ·
          </span>
          <span>
            {t.frontClearanceLabel}:{' '}
            <strong
              className={`font-semibold ${
                robot.lidar.frontClearance < 30
                  ? 'text-amber-400'
                  : 'text-zinc-50'
              }`}
            >
              {robot.lidar.frontClearance.toFixed(1)} cm
            </strong>
          </span>
          <span aria-hidden="true" className="text-zinc-700">
            ·
          </span>
          <span>
            {t.simTimeLabel}:{' '}
            <strong className="font-semibold text-zinc-50">
              {formatTime(robot.simTime)}
            </strong>
          </span>
        </div>
      </div>
    </section>
  );
};
