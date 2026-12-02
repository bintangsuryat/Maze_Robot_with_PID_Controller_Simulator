import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Zap,
} from 'lucide-react';
import { PID_PRESETS } from '../data/mazePresets';
import { MAX_POSSIBLE_SPEED } from '../engine/simulationEngine';
import { Translations } from '../i18n/translations';
import {
  Language,
  MotorConfig,
  PidConfig,
  RobotState,
  WallSide,
} from '../types/simulation';

interface ControlPanelProps {
  isRunning: boolean;
  simSpeedMultiplier: number;
  pidConfig: PidConfig;
  motorConfig: MotorConfig;
  robot: RobotState;
  lang: Language;
  t: Translations;
  onToggleRun: () => void;
  onStep: () => void;
  onReset: () => void;
  onPerturb: () => void;
  onChangeSimSpeed: (mult: number) => void;
  onUpdatePid: (patch: Partial<PidConfig>) => void;
  onApplyPidPreset: (kp: number, ki: number, kd: number) => void;
  onUpdateMotor: (patch: Partial<MotorConfig>) => void;
}

interface ParamSliderProps {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  decimals?: number;
  onChange: (val: number) => void;
}

const ParamSlider: React.FC<ParamSliderProps> = ({
  id,
  label,
  hint,
  value,
  min,
  max,
  step,
  unit,
  decimals = 2,
  onChange,
}) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-semibold text-zinc-100"
        >
          {label}
        </label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            aria-label={label}
            value={Number(value.toFixed(decimals))}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const parsed = parseFloat(e.target.value);
              if (!Number.isNaN(parsed)) {
                onChange(Math.max(min, Math.min(max, parsed)));
              }
            }}
            className="w-18 rounded-md border border-[#2A2A32] bg-[#0B0B0E] px-2 py-0.5 text-right font-mono text-xs font-semibold text-zinc-50 tabular-nums focus:border-[#14F1D9] focus:outline-none"
          />
          {unit && (
            <span className="font-mono text-[11px] text-zinc-400">
              {unit}
            </span>
          )}
        </div>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="lab-slider"
      />
      {hint && (
        <p className="text-[11px] leading-snug text-zinc-400">
          {hint}
        </p>
      )}
    </div>
  );
};

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isRunning,
  simSpeedMultiplier,
  pidConfig,
  motorConfig,
  robot,
  lang,
  t,
  onToggleRun,
  onStep,
  onReset,
  onPerturb,
  onChangeSimSpeed,
  onUpdatePid,
  onApplyPidPreset,
  onUpdateMotor,
}) => {
  const basePct = Math.round((motorConfig.baseSpeed / MAX_POSSIBLE_SPEED) * 100);
  const maxPct = Math.round((motorConfig.maxSpeed / MAX_POSSIBLE_SPEED) * 100);

  const steeringDiff = robot.leftPwm - robot.rightPwm;
  const steeringLabel =
    Math.abs(steeringDiff) < 3
      ? t.steeringStraight
      : steeringDiff > 0
      ? t.steeringRight
      : t.steeringLeft;

  const renderMotorBar = (label: string, pwm: number, vel: number) => {
    const absPct = Math.min(100, Math.abs(pwm));
    const isReverse = pwm < -0.5;
    return (
      <div className="space-y-1">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium text-zinc-300">
            {label}
          </span>
          <span className="font-mono tabular-nums text-zinc-100">
            <strong className="font-semibold">
              {pwm >= 0 ? '+' : ''}
              {pwm.toFixed(0)}%
            </strong>
            <span className="ml-1.5 text-[11px] text-zinc-400">
              ({vel.toFixed(0)} cm/s)
            </span>
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1C1C23]">
          <div
            className={`h-full rounded-full transition-[width] duration-75 ${
              isReverse ? 'bg-amber-400' : 'bg-[#14F1D9]'
            }`}
            style={{ width: `${absPct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <aside className="flex flex-col gap-4 rounded-xl border border-[#24242B] bg-[#111114] p-4">
      {/* 1. Playback & Speed Controls */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-50">
            {t.playbackSection}
          </h2>
          <div className="flex items-center rounded-md border border-[#24242B] bg-[#0B0B0E] p-0.5">
            {[0.5, 1, 2].map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => onChangeSimSpeed(mult)}
                className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  simSpeedMultiplier === mult
                    ? 'bg-[#1D1D24] text-[#14F1D9]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {mult}x
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleRun}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isRunning
                ? 'bg-amber-400 text-[#070709] hover:bg-amber-300'
                : 'bg-[#14F1D9] text-[#070709] hover:bg-[#4FF8E5]'
            }`}
          >
            {isRunning ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isRunning ? t.pause : t.play}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2A2A32] bg-[#16161B] px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-[#1E1E26] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.reset}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onStep}
            disabled={isRunning}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#24242B] bg-[#0B0B0E] px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-[#18181F] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
            {t.step}
          </button>

          <button
            type="button"
            onClick={onPerturb}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#24242B] bg-[#0B0B0E] px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-[#18181F] whitespace-nowrap shrink-0"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            {t.perturb}
          </button>
        </div>
      </section>

      <hr className="border-[#24242B]" />

      {/* 2. Real-Time PID Parameter Tuner */}
      <section className="space-y-3.5">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-50">
            {t.pidSection}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {PID_PRESETS.map((preset) => {
              const active =
                Math.abs(pidConfig.kp - preset.kp) < 0.02 &&
                Math.abs(pidConfig.ki - preset.ki) < 0.01 &&
                Math.abs(pidConfig.kd - preset.kd) < 0.02;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onApplyPidPreset(preset.kp, preset.ki, preset.kd)
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#14F1D9]/45 bg-[#14F1D9]/12 text-[#14F1D9]'
                      : 'border-[#24242B] bg-[#0B0B0E] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {lang === 'id' ? preset.labelId : preset.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        <ParamSlider
          id="slider-kp"
          label={t.kpName}
          hint={t.kpHint}
          value={pidConfig.kp}
          min={0}
          max={5}
          step={0.05}
          onChange={(kp) => onUpdatePid({ kp })}
        />

        <ParamSlider
          id="slider-ki"
          label={t.kiName}
          hint={t.kiHint}
          value={pidConfig.ki}
          min={0}
          max={1.5}
          step={0.01}
          onChange={(ki) => onUpdatePid({ ki })}
        />

        <ParamSlider
          id="slider-kd"
          label={t.kdName}
          hint={t.kdHint}
          value={pidConfig.kd}
          min={0}
          max={2.5}
          step={0.02}
          onChange={(kd) => onUpdatePid({ kd })}
        />

        {/* Decomposed Live PID Signal Readout */}
        <div className="rounded-lg border border-[#24242B] bg-[#0B0B0E] px-3 py-2">
          <div className="mb-1 text-[11px] font-medium text-zinc-400">
            {t.pidTermsLabel}
          </div>
          <div className="grid grid-cols-4 gap-1 font-mono text-xs tabular-nums">
            <div>
              <span className="block text-[10px] text-zinc-500">P</span>
              <span className="font-semibold text-[#14F1D9]">
                {robot.pid.pTerm >= 0 ? '+' : ''}
                {robot.pid.pTerm.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-zinc-500">I</span>
              <span className="font-semibold text-emerald-400">
                {robot.pid.iTerm >= 0 ? '+' : ''}
                {robot.pid.iTerm.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-zinc-500">D</span>
              <span className="font-semibold text-amber-400">
                {robot.pid.dTerm >= 0 ? '+' : ''}
                {robot.pid.dTerm.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-zinc-500">u(t)</span>
              <span className="font-semibold text-zinc-50">
                {robot.pid.output >= 0 ? '+' : ''}
                {robot.pid.output.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <hr className="border-[#24242B]" />

      {/* 3. Intuitive Motor Speed & Wall Target Controls */}
      <section className="space-y-3.5">
        <h2 className="text-sm font-semibold tracking-tight text-zinc-50">
          {t.motorSection}
        </h2>

        {/* Reference Wall Selection */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-zinc-400">
            {t.followSideLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#24242B] bg-[#0B0B0E] p-0.5">
            {(['left', 'right'] as WallSide[]).map((side) => {
              const active = motorConfig.followSide === side;
              return (
                <button
                  key={side}
                  type="button"
                  onClick={() => onUpdateMotor({ followSide: side })}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1D1D24] text-[#14F1D9]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {side === 'left' ? (
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {side === 'left' ? t.leftWall : t.rightWall}
                </button>
              );
            })}
          </div>
        </div>

        {/* Wall Setpoint */}
        <ParamSlider
          id="slider-setpoint"
          label={t.setpointLabel}
          hint=""
          value={pidConfig.setpoint}
          min={3}
          max={48}
          step={1}
          unit="cm"
          decimals={0}
          onChange={(setpoint) => onUpdatePid({ setpoint })}
        />

        {/* Base Speed with Quick Throttle Buttons */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="slider-base-speed"
              className="font-semibold text-zinc-100"
            >
              {t.baseSpeedLabel}
            </label>
            <span className="font-mono font-semibold text-zinc-50 tabular-nums">
              {basePct}%{' '}
              <span className="font-normal text-zinc-400">
                ({motorConfig.baseSpeed.toFixed(0)} cm/s)
              </span>
            </span>
          </div>
          <input
            id="slider-base-speed"
            type="range"
            min={15}
            max={140}
            step={5}
            value={motorConfig.baseSpeed}
            onChange={(e) => {
              const nextBase = parseFloat(e.target.value);
              onUpdateMotor({
                baseSpeed: nextBase,
                maxSpeed: Math.max(motorConfig.maxSpeed, nextBase + 15),
              });
            }}
            className="lab-slider"
          />
          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            {[
              { label: t.speedSlow, speed: 45 },
              { label: t.speedMedium, speed: 80 },
              { label: t.speedFast, speed: 120 },
            ].map((item) => {
              const active = Math.abs(motorConfig.baseSpeed - item.speed) <= 5;
              return (
                <button
                  key={item.speed}
                  type="button"
                  onClick={() =>
                    onUpdateMotor({
                      baseSpeed: item.speed,
                      maxSpeed: Math.max(motorConfig.maxSpeed, item.speed + 20),
                    })
                  }
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#14F1D9]/45 bg-[#14F1D9]/12 text-[#14F1D9]'
                      : 'border-[#24242B] bg-[#0B0B0E] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Max Speed Cap */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="slider-max-speed"
              className="font-medium text-zinc-300"
            >
              {t.maxSpeedLabel}
            </label>
            <span className="font-mono font-semibold text-zinc-50 tabular-nums">
              {maxPct}%{' '}
              <span className="font-normal text-zinc-400">
                ({motorConfig.maxSpeed.toFixed(0)} cm/s)
              </span>
            </span>
          </div>
          <input
            id="slider-max-speed"
            type="range"
            min={45}
            max={150}
            step={5}
            value={motorConfig.maxSpeed}
            onChange={(e) =>
              onUpdateMotor({ maxSpeed: parseFloat(e.target.value) })
            }
            className="lab-slider"
          />
        </div>

        {/* Live Differential Motor Gauges */}
        <div className="space-y-2.5 rounded-lg border border-[#24242B] bg-[#0B0B0E] p-3">
          {renderMotorBar(t.leftMotor, robot.leftPwm, robot.leftVel)}
          {renderMotorBar(t.rightMotor, robot.rightPwm, robot.rightVel)}
          <div className="flex items-center justify-between border-t border-[#24242B] pt-2 text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Gauge className="h-3.5 w-3.5 text-[#14F1D9]" aria-hidden="true" />
              {steeringLabel}
            </span>
            <span className="font-mono tabular-nums text-zinc-300">
              ΔPWM: {steeringDiff >= 0 ? '+' : ''}
              {steeringDiff.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Motor Trim Bias & LiDAR Sensor Noise */}
        <div className="space-y-3 pt-1">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-motor-trim"
                className="font-medium text-zinc-400"
              >
                {t.motorTrimLabel}
              </label>
              <span className="font-mono text-xs text-zinc-300 tabular-nums">
                {motorConfig.motorTrim >= 0 ? '+' : ''}
                {motorConfig.motorTrim.toFixed(0)} cm/s
              </span>
            </div>
            <input
              id="slider-motor-trim"
              type="range"
              min={-12}
              max={12}
              step={1}
              value={motorConfig.motorTrim}
              onChange={(e) =>
                onUpdateMotor({ motorTrim: parseFloat(e.target.value) })
              }
              className="lab-slider"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              {t.sensorNoiseLabel}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={motorConfig.sensorNoise}
              onClick={() =>
                onUpdateMotor({ sensorNoise: !motorConfig.sensorNoise })
              }
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                motorConfig.sensorNoise
                  ? 'border-[#14F1D9]/45 bg-[#14F1D9]/12 text-[#14F1D9]'
                  : 'border-[#24242B] bg-[#0B0B0E] text-zinc-400'
              }`}
            >
              {motorConfig.sensorNoise ? t.on : t.off}
            </button>
          </div>
        </div>
      </section>
    </aside>
  );
};
