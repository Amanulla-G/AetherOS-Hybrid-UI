import React, { useEffect, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { MaterialPalette } from '../../types/os';

interface ClockAppProps {
  isDark: boolean;
  palette: MaterialPalette;
  timeStr: string;
  dateStr: string;
  timerRunning: boolean;
  timerSeconds: number;
  onStartTimer: (seconds?: number) => void;
  onPauseTimer: () => void;
  onResetTimer: (seconds?: number) => void;
}

function formatMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ClockApp: React.FC<ClockAppProps> = ({
  isDark,
  palette,
  timeStr,
  dateStr,
  timerRunning,
  timerSeconds,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
}) => {
  const tokens = isDark ? palette.dark : palette.light;
  const [tab, setTab] = useState<'clock' | 'timer' | 'stopwatch'>('timer');

  // Stopwatch local state
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!swRunning) return;
    const start = Date.now() - swMs;
    const id = window.setInterval(() => {
      setSwMs(Date.now() - start);
    }, 35);
    return () => window.clearInterval(id);
  }, [swRunning, swMs]);

  const formatSw = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  return (
    <div
      className="h-full flex flex-col justify-between px-4 pt-2 pb-8"
      style={{ color: tokens.onSurface }}
    >
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight mb-3">Clock</h1>

        {/* Segmented Control */}
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-2xl"
          style={{ backgroundColor: tokens.surfaceContainer }}
        >
          {(['clock', 'timer', 'stopwatch'] as const).map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className="py-2 rounded-xl text-xs font-semibold capitalize transition-colors"
                style={{
                  backgroundColor: active ? tokens.primaryContainer : 'transparent',
                  color: active ? tokens.onPrimaryContainer : tokens.onSurfaceVariant,
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 flex flex-col items-center justify-center py-4">
        {tab === 'clock' && (
          <div className="flex flex-col items-center text-center gap-4 w-full">
            <div
              className="w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center shadow-inner"
              style={{
                backgroundColor: tokens.surfaceContainer,
                borderColor: tokens.primaryContainer,
              }}
            >
              <span className="font-mono text-4xl font-bold">{timeStr}</span>
              <span className="text-xs mt-1" style={{ color: tokens.onSurfaceVariant }}>
                {dateStr}
              </span>
            </div>

            <div className="w-full flex flex-col gap-2 mt-2">
              {[
                { city: 'San Francisco', offset: 'Local', temp: '21°C' },
                { city: 'London', offset: '+8 hrs', temp: '11°C' },
                { city: 'Tokyo', offset: '+17 hrs', temp: '14°C' },
              ].map((w) => (
                <div
                  key={w.city}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl border"
                  style={{
                    backgroundColor: tokens.surfaceContainer,
                    borderColor: tokens.outline,
                  }}
                >
                  <div className="text-left">
                    <p className="text-sm font-semibold">{w.city}</p>
                    <p className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                      {w.offset}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold">{w.temp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'timer' && (
          <div className="flex flex-col items-center justify-center gap-6 w-full">
            <div
              className="w-52 h-52 rounded-full border-[6px] flex flex-col items-center justify-center"
              style={{
                borderColor: timerRunning ? tokens.primary : tokens.surfaceContainerHigh,
                backgroundColor: tokens.surfaceContainer,
              }}
            >
              <span className="text-[11px] font-medium mb-1" style={{ color: tokens.primary }}>
                {timerRunning ? 'Synced to Dynamic Capsule' : 'Focus Timer'}
              </span>
              <span className="font-mono text-5xl font-bold tracking-tight">
                {formatMMSS(timerSeconds)}
              </span>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-2">
              {[
                { label: '5m', sec: 300 },
                { label: '15m', sec: 900 },
                { label: '25m', sec: 1500 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onResetTimer(p.sec)}
                  className="px-4 py-2 rounded-full text-xs font-semibold border transition-transform active:scale-95"
                  style={{
                    backgroundColor: tokens.surfaceContainer,
                    borderColor: tokens.outline,
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onResetTimer(1500)}
                className="w-12 h-12 rounded-full flex items-center justify-center border"
                style={{
                  backgroundColor: tokens.surfaceContainer,
                  borderColor: tokens.outline,
                }}
                aria-label="Reset timer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => (timerRunning ? onPauseTimer() : onStartTimer())}
                className="h-12 px-7 rounded-full font-semibold text-sm flex items-center gap-2 shadow-md transition-transform active:scale-95"
                style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Start Focus
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {tab === 'stopwatch' && (
          <div className="flex flex-col items-center justify-between h-full w-full py-2">
            <div className="my-auto text-center">
              <span className="font-mono text-5xl font-bold tracking-tight">
                {formatSw(swMs)}
              </span>
            </div>

            {laps.length > 0 && (
              <div className="w-full max-h-36 overflow-y-auto no-scrollbar flex flex-col gap-1.5 mb-4">
                {laps.map((lap, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-4 py-2 rounded-xl text-xs font-mono"
                    style={{ backgroundColor: tokens.surfaceContainer }}
                  >
                    <span style={{ color: tokens.onSurfaceVariant }}>
                      Lap {laps.length - idx}
                    </span>
                    <span className="font-semibold">{formatSw(lap)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (swRunning) {
                    setLaps((prev) => [swMs, ...prev]);
                  } else {
                    setSwMs(0);
                    setLaps([]);
                  }
                }}
                className="w-12 h-12 rounded-full flex items-center justify-center border"
                style={{
                  backgroundColor: tokens.surfaceContainer,
                  borderColor: tokens.outline,
                }}
                aria-label={swRunning ? 'Lap' : 'Reset'}
              >
                {swRunning ? <Flag className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setSwRunning((r) => !r)}
                className="h-12 px-8 rounded-full font-semibold text-sm flex items-center gap-2 transition-transform active:scale-95"
                style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
              >
                {swRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {swRunning ? 'Pause' : 'Start'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
