import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CornerDownRight,
  Eraser,
  PauseCircle,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { RobotState, TelemetrySample } from '../types/simulation';

interface ErrorChartProps {
  samples: TelemetrySample[];
  robot: RobotState;
  t: Translations;
  onClear: () => void;
}

interface ChannelVisibility {
  error: boolean;
  p: boolean;
  i: boolean;
  d: boolean;
}

export const ErrorChart: React.FC<ErrorChartProps> = ({
  samples,
  robot,
  t,
  onClear,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 720, height: 210 });
  const [channels, setChannels] = useState<ChannelVisibility>({
    error: true,
    p: false,
    i: false,
    d: false,
  });
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setSize({
          width: Math.max(300, Math.round(rect.width)),
          height: rect.width < 520 ? 185 : 215,
        });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const metrics = useMemo(() => {
    if (samples.length === 0) {
      return { mae: 0, peak: 0 };
    }
    let sumAbs = 0;
    let peak = 0;
    for (let i = 0; i < samples.length; i++) {
      const a = Math.abs(samples[i].error);
      sumAbs += a;
      if (a > peak) peak = a;
    }
    return {
      mae: sumAbs / samples.length,
      peak,
    };
  }, [samples]);

  const pad = { top: 14, right: 14, bottom: 26, left: 44 };
  const plotW = Math.max(100, size.width - pad.left - pad.right);
  const plotH = Math.max(80, size.height - pad.top - pad.bottom);

  const windowSpan = 15;
  const latestTime = samples.length > 0 ? samples[samples.length - 1].time : 15;
  const minTime = Math.max(0, latestTime - windowSpan);
  const maxTime = Math.max(windowSpan, latestTime);

  const yLimit = useMemo(() => {
    let maxVal = 18;
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      if (channels.error) maxVal = Math.max(maxVal, Math.abs(s.error));
      if (channels.p) maxVal = Math.max(maxVal, Math.abs(s.pTerm));
      if (channels.i) maxVal = Math.max(maxVal, Math.abs(s.iTerm));
      if (channels.d) maxVal = Math.max(maxVal, Math.abs(s.dTerm));
    }
    if (maxVal <= 20) return 20;
    if (maxVal <= 35) return 35;
    if (maxVal <= 50) return 50;
    if (maxVal <= 80) return 80;
    return Math.ceil(maxVal / 20) * 20;
  }, [channels, samples]);

  const xForTime = (time: number) =>
    pad.left + ((time - minTime) / Math.max(0.01, maxTime - minTime)) * plotW;

  const yForValue = (val: number) => {
    const clamped = Math.max(-yLimit, Math.min(yLimit, val));
    return pad.top + ((yLimit - clamped) / (2 * yLimit)) * plotH;
  };

  const buildPolyline = (accessor: (s: TelemetrySample) => number) => {
    if (samples.length === 0) return '';
    return samples
      .map((s) => `${xForTime(s.time).toFixed(1)},${yForValue(accessor(s)).toFixed(1)}`)
      .join(' ');
  };

  const errorPath = useMemo(
    () => (channels.error ? buildPolyline((s) => s.error) : ''),
    [channels.error, samples, maxTime, minTime, yLimit, plotW, plotH]
  );
  const pPath = useMemo(
    () => (channels.p ? buildPolyline((s) => s.pTerm) : ''),
    [channels.p, samples, maxTime, minTime, yLimit, plotW, plotH]
  );
  const iPath = useMemo(
    () => (channels.i ? buildPolyline((s) => s.iTerm) : ''),
    [channels.i, samples, maxTime, minTime, yLimit, plotW, plotH]
  );
  const dPath = useMemo(
    () => (channels.d ? buildPolyline((s) => s.dTerm) : ''),
    [channels.d, samples, maxTime, minTime, yLimit, plotW, plotH]
  );

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (samples.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    if (relX < pad.left || relX > size.width - pad.right) {
      setHoverIdx(null);
      return;
    }
    const targetTime =
      minTime + ((relX - pad.left) / plotW) * (maxTime - minTime);
    let nearest = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < samples.length; i++) {
      const diff = Math.abs(samples[i].time - targetTime);
      if (diff < bestDiff) {
        bestDiff = diff;
        nearest = i;
      }
    }
    setHoverIdx(nearest);
  };

  const hoveredSample =
    hoverIdx !== null && hoverIdx < samples.length ? samples[hoverIdx] : null;

  const renderStatus = () => {
    switch (robot.status) {
      case 'collided':
        return (
          <span className="inline-flex items-center gap-1.5 font-medium text-rose-400">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            {t.statusCollided}
          </span>
        );
      case 'oscillating':
        return (
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-400">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            {t.statusOscillating}
          </span>
        );
      case 'cornering':
        return (
          <span className="inline-flex items-center gap-1.5 font-medium text-[#14F1D9]">
            <CornerDownRight className="h-3.5 w-3.5" aria-hidden="true" />
            {t.statusCornering}
          </span>
        );
      case 'nominal':
        return (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t.statusNominal}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-400">
            <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {t.statusIdle}
          </span>
        );
    }
  };

  const yTicks = [-yLimit, -yLimit / 2, 0, yLimit / 2, yLimit];
  const zeroY = yForValue(0);
  const tolTop = yForValue(2);
  const tolBottom = yForValue(-2);

  return (
    <section
      id="chart-section"
      className="rounded-xl border border-[#24242B] bg-[#111114] overflow-hidden"
    >
      {/* Header & Channel Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24242B] px-4 py-2.5">
        <div>
          <h2 className="text-sm font-semibold text-zinc-50">
            {t.chartTitle}
          </h2>
          <p className="text-xs text-zinc-400">
            {t.chartSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                key: 'error',
                label: t.channelError,
                swatch: '#14F1D9',
              },
              {
                key: 'p',
                label: t.channelP,
                swatch: '#A78BFA',
              },
              {
                key: 'i',
                label: t.channelI,
                swatch: '#34D399',
              },
              {
                key: 'd',
                label: t.channelD,
                swatch: '#F59E0B',
              },
            ] as const
          ).map((ch) => {
            const active = channels[ch.key];
            return (
              <button
                key={ch.key}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setChannels((prev) => ({ ...prev, [ch.key]: !prev[ch.key] }))
                }
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#2E2E38] bg-[#1A1A22] text-zinc-100'
                    : 'border-[#24242B] bg-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: active ? ch.swatch : '#52525B' }}
                  aria-hidden="true"
                />
                {ch.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-md border border-[#24242B] bg-[#0B0B0E] px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-[#18181F] whitespace-nowrap shrink-0"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            {t.clearChart}
          </button>
        </div>
      </div>

      {/* 4-Column Tabular KPI Strip */}
      <div className="grid grid-cols-2 gap-3 border-b border-[#24242B] bg-[#0B0B0E] px-4 py-2.5 sm:grid-cols-4">
        <div>
          <span className="block text-[11px] text-zinc-400">
            {t.currentError}
          </span>
          <span className="font-mono text-base font-semibold text-zinc-50 tabular-nums">
            {robot.pid.error >= 0 ? '+' : ''}
            {robot.pid.error.toFixed(2)}{' '}
            <span className="text-xs font-normal text-zinc-500">cm</span>
          </span>
        </div>

        <div>
          <span className="block text-[11px] text-zinc-400">
            {t.maeError}
          </span>
          <span className="font-mono text-base font-semibold text-zinc-50 tabular-nums">
            {metrics.mae.toFixed(2)}{' '}
            <span className="text-xs font-normal text-zinc-500">cm</span>
          </span>
        </div>

        <div>
          <span className="block text-[11px] text-zinc-400">
            {t.peakError}
          </span>
          <span className="font-mono text-base font-semibold text-zinc-50 tabular-nums">
            {metrics.peak.toFixed(2)}{' '}
            <span className="text-xs font-normal text-zinc-500">cm</span>
          </span>
        </div>

        <div>
          <span className="block text-[11px] text-zinc-400">
            {t.controlStatus}
          </span>
          <div className="mt-0.5 text-xs">{renderStatus()}</div>
        </div>
      </div>

      {/* Responsive OLED SVG Oscilloscope */}
      <div ref={wrapperRef} className="relative w-full bg-[#08080A] px-2 py-2">
        <svg
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          className="block w-full select-none cursor-crosshair"
        >
          {/* Tolerance deadband ±2cm */}
          <rect
            x={pad.left}
            y={tolTop}
            width={plotW}
            height={Math.max(1, tolBottom - tolTop)}
            fill="rgba(20, 241, 217, 0.06)"
          />

          {/* Horizontal Grid & Y Axis Ticks */}
          {yTicks.map((tick) => {
            const y = yForValue(tick);
            const isZero = tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={size.width - pad.right}
                  y2={y}
                  stroke={isZero ? '#52525B' : '#1B1B22'}
                  strokeWidth={isZero ? 1.2 : 1}
                  strokeDasharray={isZero ? '4 4' : undefined}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-zinc-500 font-mono text-[10px]"
                >
                  {tick > 0 ? `+${tick}` : tick}
                </text>
              </g>
            );
          })}

          {/* Vertical Time Ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const timeVal = minTime + frac * (maxTime - minTime);
            const x = pad.left + frac * plotW;
            return (
              <g key={frac}>
                <line
                  x1={x}
                  y1={pad.top}
                  x2={x}
                  y2={pad.top + plotH}
                  stroke="#1B1B22"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={size.height - 6}
                  textAnchor={frac === 0 ? 'start' : frac === 1 ? 'end' : 'middle'}
                  className="fill-zinc-500 font-mono text-[10px]"
                >
                  {timeVal.toFixed(1)}s
                </text>
              </g>
            );
          })}

          <text
            x={pad.left + 6}
            y={zeroY - 5}
            className="fill-zinc-500 font-mono text-[10px]"
          >
            e = 0 cm
          </text>

          {channels.p && pPath && (
            <polyline
              fill="none"
              stroke="#A78BFA"
              strokeWidth={1.4}
              strokeOpacity={0.88}
              points={pPath}
            />
          )}
          {channels.i && iPath && (
            <polyline
              fill="none"
              stroke="#34D399"
              strokeWidth={1.4}
              strokeOpacity={0.88}
              points={iPath}
            />
          )}
          {channels.d && dPath && (
            <polyline
              fill="none"
              stroke="#F59E0B"
              strokeWidth={1.4}
              strokeOpacity={0.88}
              points={dPath}
            />
          )}
          {channels.error && errorPath && (
            <polyline
              fill="none"
              stroke="#14F1D9"
              strokeWidth={2.1}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={errorPath}
            />
          )}

          {hoveredSample && (
            <g>
              <line
                x1={xForTime(hoveredSample.time)}
                y1={pad.top}
                x2={xForTime(hoveredSample.time)}
                y2={pad.top + plotH}
                stroke="#71717A"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              {channels.error && (
                <circle
                  cx={xForTime(hoveredSample.time)}
                  cy={yForValue(hoveredSample.error)}
                  r={4}
                  fill="#14F1D9"
                  stroke="#08080A"
                  strokeWidth={1.5}
                />
              )}
            </g>
          )}
        </svg>

        {samples.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rounded-md border border-[#24242B] bg-[#111114]/90 px-3 py-1.5 text-xs text-zinc-400">
              {t.noChartData}
            </span>
          </div>
        )}

        {hoveredSample && (
          <div className="pointer-events-none absolute right-4 top-3 rounded-lg border border-[#2A2A32] bg-[#111114]/95 px-2.5 py-1.5 font-mono text-[11px] text-zinc-100 shadow-lg tabular-nums">
            <div>t = {hoveredSample.time.toFixed(2)}s</div>
            <div className="text-[#14F1D9]">
              e = {hoveredSample.error >= 0 ? '+' : ''}
              {hoveredSample.error.toFixed(2)} cm
            </div>
            {(channels.p || channels.i || channels.d) && (
              <div className="text-[10px] text-zinc-400">
                P:{hoveredSample.pTerm.toFixed(1)} · I:{hoveredSample.iTerm.toFixed(1)} · D:
                {hoveredSample.dTerm.toFixed(1)}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
