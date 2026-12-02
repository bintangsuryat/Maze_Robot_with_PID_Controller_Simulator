import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { ErrorChart } from './components/ErrorChart';
import { MazeCanvas } from './components/MazeCanvas';
import { PidGuideModal } from './components/PidGuideModal';
import { TopBar } from './components/TopBar';
import {
  MAZE_CELL_SIZE,
  MAZE_COLS,
  MAZE_PRESETS,
  MAZE_ROWS,
  createBlankArenaGrid,
} from './data/mazePresets';
import {
  buildWallSegmentsFromGrid,
  castLidar180,
  createInitialRobotState,
  createPidMemory,
  stepSimulationPhysics,
} from './engine/simulationEngine';
import { TRANSLATIONS } from './i18n/translations';
import {
  EditorTool,
  Language,
  LayerVisibility,
  MotorConfig,
  PidConfig,
  RobotPose,
  RobotState,
  SavedCustomMaze,
  TelemetrySample,
  WorkspaceMode,
} from './types/simulation';

const FIXED_DT = 1 / 120;
const SAMPLE_INTERVAL = 0.04;
const MAX_SAMPLES = 380;
const CUSTOM_MAZES_STORAGE_KEY = 'pid_bean_custom_mazes_v1';

function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => row.slice());
}

function loadSavedCustomMazes(): SavedCustomMaze[] {
  try {
    const raw = localStorage.getItem(CUSTOM_MAZES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedCustomMaze =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Array.isArray(item.grid) &&
        item.spawn &&
        typeof item.spawn.x === 'number' &&
        typeof item.spawn.y === 'number'
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('pid_maze_lang');
    return saved === 'en' || saved === 'id' ? saved : 'id';
  });

  const [customMazes, setCustomMazes] = useState<SavedCustomMaze[]>(() =>
    loadSavedCustomMazes()
  );

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    MAZE_PRESETS[0].id
  );
  const [grid, setGrid] = useState<number[][]>(() =>
    cloneGrid(MAZE_PRESETS[0].grid)
  );
  const [spawn, setSpawn] = useState<RobotPose>(() => ({
    ...MAZE_PRESETS[0].spawn,
  }));
  const [isCustomEdited, setIsCustomEdited] = useState(false);

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('simulate');
  const [editorTool, setEditorTool] = useState<EditorTool>('draw');
  const [layers, setLayers] = useState<LayerVisibility>({
    showLidar: true,
    showTrail: true,
    showWallVectors: true,
  });

  const [isRunning, setIsRunning] = useState(false);
  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);

  const [pidConfig, setPidConfig] = useState<PidConfig>({
    kp: 1.45,
    ki: 0.12,
    kd: 0.48,
    setpoint: 18,
    antiWindupLimit: 80,
  });

  const [motorConfig, setMotorConfig] = useState<MotorConfig>({
    baseSpeed: 75,
    maxSpeed: 130,
    followSide: MAZE_PRESETS[0].recommendedSide,
    sensorNoise: false,
    motorTrim: 0,
  });

  const segments = useMemo(
    () => buildWallSegmentsFromGrid(grid, MAZE_CELL_SIZE),
    [grid]
  );

  const [robot, setRobot] = useState<RobotState>(() =>
    createInitialRobotState(
      MAZE_PRESETS[0].spawn,
      buildWallSegmentsFromGrid(MAZE_PRESETS[0].grid, MAZE_CELL_SIZE),
      {
        baseSpeed: 75,
        maxSpeed: 130,
        followSide: MAZE_PRESETS[0].recommendedSide,
        sensorNoise: false,
        motorTrim: 0,
      },
      {
        kp: 1.45,
        ki: 0.12,
        kd: 0.48,
        setpoint: 18,
        antiWindupLimit: 80,
      }
    )
  );

  const [samples, setSamples] = useState<TelemetrySample[]>([]);

  const gridRef = useRef(grid);
  const segmentsRef = useRef(segments);
  const pidConfigRef = useRef(pidConfig);
  const motorConfigRef = useRef(motorConfig);
  const simSpeedRef = useRef(simSpeedMultiplier);
  const robotRef = useRef(robot);
  const pidMemoryRef = useRef(createPidMemory());
  const nextSampleTimeRef = useRef(0);
  const perturbSignRef = useRef(1);

  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);

  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

  useEffect(() => {
    pidConfigRef.current = pidConfig;
  }, [pidConfig]);

  useEffect(() => {
    motorConfigRef.current = motorConfig;
  }, [motorConfig]);

  useEffect(() => {
    simSpeedRef.current = simSpeedMultiplier;
  }, [simSpeedMultiplier]);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('pid_maze_lang', lang);
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(
        CUSTOM_MAZES_STORAGE_KEY,
        JSON.stringify(customMazes)
      );
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [customMazes]);

  const t = TRANSLATIONS[lang];

  const resetRobotToPose = useCallback(
    (targetPose: RobotPose, activeSegments = segmentsRef.current) => {
      pidMemoryRef.current = createPidMemory();
      nextSampleTimeRef.current = 0;
      const fresh = createInitialRobotState(
        targetPose,
        activeSegments,
        motorConfigRef.current,
        pidConfigRef.current
      );
      robotRef.current = fresh;
      setRobot(fresh);
      setSamples([]);
    },
    []
  );

  const refreshStaticLidar = useCallback(
    (activeSegments = segmentsRef.current) => {
      const cur = robotRef.current;
      const lidar = castLidar180(
        { x: cur.x, y: cur.y, theta: cur.theta },
        activeSegments,
        motorConfigRef.current.followSide,
        false
      );
      const updated: RobotState = {
        ...cur,
        lidar,
        pid: {
          ...cur.pid,
          error: pidConfigRef.current.setpoint - lidar.sidePerpDist,
        },
      };
      robotRef.current = updated;
      setRobot(updated);
    },
    []
  );

  useEffect(() => {
    if (!isRunning) return;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let accumulator = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;
      accumulator += elapsed * simSpeedRef.current;

      let current = robotRef.current;
      const newSamples: TelemetrySample[] = [];
      let stepped = false;

      while (accumulator >= FIXED_DT) {
        current = stepSimulationPhysics(
          current,
          FIXED_DT,
          gridRef.current,
          MAZE_CELL_SIZE,
          segmentsRef.current,
          pidConfigRef.current,
          motorConfigRef.current,
          pidMemoryRef.current,
          true
        );
        accumulator -= FIXED_DT;
        stepped = true;

        if (current.simTime >= nextSampleTimeRef.current) {
          nextSampleTimeRef.current = current.simTime + SAMPLE_INTERVAL;
          newSamples.push({
            time: current.simTime,
            error: current.pid.error,
            pTerm: current.pid.pTerm,
            iTerm: current.pid.iTerm,
            dTerm: current.pid.dTerm,
            output: current.pid.output,
            leftPwm: current.leftPwm,
            rightPwm: current.rightPwm,
          });
        }
      }

      if (stepped) {
        robotRef.current = current;
        setRobot(current);
        if (newSamples.length > 0) {
          setSamples((prev) => {
            const combined = prev.concat(newSamples);
            if (combined.length > MAX_SAMPLES) {
              return combined.slice(combined.length - MAX_SAMPLES);
            }
            return combined;
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) {
      refreshStaticLidar(segments);
    }
  }, [
    isRunning,
    motorConfig.followSide,
    pidConfig.setpoint,
    refreshStaticLidar,
    segments,
  ]);

  const handleToggleRun = useCallback(() => {
    if (workspaceMode === 'edit') {
      setWorkspaceMode('simulate');
    }
    setIsRunning((prev) => !prev);
  }, [workspaceMode]);

  const handleStep = useCallback(() => {
    if (isRunning) return;
    let current = robotRef.current;
    for (let i = 0; i < 4; i++) {
      current = stepSimulationPhysics(
        current,
        FIXED_DT,
        gridRef.current,
        MAZE_CELL_SIZE,
        segmentsRef.current,
        pidConfigRef.current,
        motorConfigRef.current,
        pidMemoryRef.current,
        true
      );
    }
    robotRef.current = current;
    setRobot(current);
    setSamples((prev) => {
      const next = prev.concat({
        time: current.simTime,
        error: current.pid.error,
        pTerm: current.pid.pTerm,
        iTerm: current.pid.iTerm,
        dTerm: current.pid.dTerm,
        output: current.pid.output,
        leftPwm: current.leftPwm,
        rightPwm: current.rightPwm,
      });
      return next.length > MAX_SAMPLES
        ? next.slice(next.length - MAX_SAMPLES)
        : next;
    });
  }, [isRunning]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    resetRobotToPose(spawn);
  }, [resetRobotToPose, spawn]);

  const handlePerturb = useCallback(() => {
    const sign = perturbSignRef.current;
    perturbSignRef.current = -sign;
    const cur = robotRef.current;
    const nudgedPose: RobotPose = {
      x: cur.x,
      y: cur.y,
      theta: cur.theta + sign * (Math.PI / 7),
    };
    const lidar = castLidar180(
      nudgedPose,
      segmentsRef.current,
      motorConfigRef.current.followSide,
      motorConfigRef.current.sensorNoise
    );
    const next: RobotState = {
      ...cur,
      ...nudgedPose,
      lidar,
      pid: {
        ...cur.pid,
        error: pidConfigRef.current.setpoint - lidar.sidePerpDist,
      },
    };
    robotRef.current = next;
    setRobot(next);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleRun();
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleReset, handleToggleRun]);

  const handleSelectPreset = (presetId: string) => {
    const builtIn = MAZE_PRESETS.find((p) => p.id === presetId);
    const custom = customMazes.find((m) => m.id === presetId);
    const target = builtIn ?? custom;
    if (!target) return;

    setIsRunning(false);
    setSelectedPresetId(target.id);
    const nextGrid = cloneGrid(target.grid);
    const nextSpawn = { ...target.spawn };
    setGrid(nextGrid);
    setSpawn(nextSpawn);
    setIsCustomEdited(false);
    setMotorConfig((prev) => ({
      ...prev,
      followSide: target.recommendedSide,
    }));
    const nextSegs = buildWallSegmentsFromGrid(nextGrid, MAZE_CELL_SIZE);
    resetRobotToPose(nextSpawn, nextSegs);
  };

  const handleSaveCustomMaze = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const existing = customMazes.find(
      (m) => m.name.toLowerCase() === trimmed.toLowerCase()
    );
    const id = existing
      ? existing.id
      : `custom:${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`;

    const entry: SavedCustomMaze = {
      id,
      name: trimmed,
      cols: MAZE_COLS,
      rows: MAZE_ROWS,
      cellSize: MAZE_CELL_SIZE,
      grid: cloneGrid(grid),
      spawn: { ...spawn },
      recommendedSide: motorConfig.followSide,
      updatedAt: Date.now(),
    };

    setCustomMazes((prev) => {
      const idx = prev.findIndex((m) => m.id === id);
      if (idx >= 0) {
        const copy = prev.slice();
        copy[idx] = entry;
        return copy;
      }
      return [...prev, entry];
    });
    setSelectedPresetId(id);
    setIsCustomEdited(false);
  };

  const handleDeleteCustomMaze = (id: string) => {
    setCustomMazes((prev) => prev.filter((m) => m.id !== id));
    if (selectedPresetId === id) {
      handleSelectPreset(MAZE_PRESETS[0].id);
    }
  };

  const handleChangeMode = (mode: WorkspaceMode) => {
    if (mode === 'edit' && isRunning) {
      setIsRunning(false);
    }
    setWorkspaceMode(mode);
  };

  const handleEditCell = (row: number, col: number, value: 0 | 1) => {
    setGrid((prev) => {
      if (prev[row]?.[col] === value) return prev;
      const next = cloneGrid(prev);
      next[row][col] = value;
      return next;
    });
    setIsCustomEdited(true);
  };

  const handleMoveSpawn = (pose: RobotPose) => {
    setSpawn(pose);
    resetRobotToPose(pose);
  };

  const handleClearInterior = () => {
    setIsRunning(false);
    const blank = createBlankArenaGrid();
    setGrid(blank);
    setIsCustomEdited(true);
    const nextSegs = buildWallSegmentsFromGrid(blank, MAZE_CELL_SIZE);
    resetRobotToPose(spawn, nextSegs);
  };

  const handleRestorePreset = () => {
    handleSelectPreset(selectedPresetId);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100">
      <TopBar
        lang={lang}
        isRunning={isRunning}
        t={t}
        onChangeLang={setLang}
        onToggleRun={handleToggleRun}
        onOpenGuide={() => setGuideOpen(true)}
      />

      <main className="mx-auto max-w-[1480px] px-4 py-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
          <ControlPanel
            isRunning={isRunning}
            simSpeedMultiplier={simSpeedMultiplier}
            pidConfig={pidConfig}
            motorConfig={motorConfig}
            robot={robot}
            lang={lang}
            t={t}
            onToggleRun={handleToggleRun}
            onStep={handleStep}
            onReset={handleReset}
            onPerturb={handlePerturb}
            onChangeSimSpeed={setSimSpeedMultiplier}
            onUpdatePid={(patch) =>
              setPidConfig((prev) => ({ ...prev, ...patch }))
            }
            onApplyPidPreset={(kp, ki, kd) =>
              setPidConfig((prev) => ({ ...prev, kp, ki, kd }))
            }
            onUpdateMotor={(patch) =>
              setMotorConfig((prev) => ({ ...prev, ...patch }))
            }
          />

          <div className="flex min-w-0 flex-col gap-4">
            <MazeCanvas
              grid={grid}
              cellSize={MAZE_CELL_SIZE}
              spawn={spawn}
              robot={robot}
              followSide={motorConfig.followSide}
              setpoint={pidConfig.setpoint}
              selectedPresetId={selectedPresetId}
              customMazes={customMazes}
              isCustomEdited={isCustomEdited}
              workspaceMode={workspaceMode}
              editorTool={editorTool}
              layers={layers}
              lang={lang}
              t={t}
              onSelectPreset={handleSelectPreset}
              onChangeMode={handleChangeMode}
              onChangeEditorTool={setEditorTool}
              onEditCell={handleEditCell}
              onMoveSpawn={handleMoveSpawn}
              onClearInterior={handleClearInterior}
              onRestorePreset={handleRestorePreset}
              onSaveCustomMaze={handleSaveCustomMaze}
              onDeleteCustomMaze={handleDeleteCustomMaze}
              onToggleLayer={(key) =>
                setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
              }
            />

            <ErrorChart
              samples={samples}
              robot={robot}
              t={t}
              onClear={() => setSamples([])}
            />
          </div>
        </div>
      </main>

      <PidGuideModal
        open={guideOpen}
        t={t}
        onClose={() => setGuideOpen(false)}
      />
    </div>
  );
}
