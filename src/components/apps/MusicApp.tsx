import React from 'react';
import { motion } from 'motion/react';
import { Disc3, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { MaterialPalette, MusicTrack } from '../../types/os';

interface MusicAppProps {
  isDark: boolean;
  palette: MaterialPalette;
  tracks: MusicTrack[];
  currentTrackIdx: number;
  isPlaying: boolean;
  progressSec: number;
  volume: number;
  onTogglePlay: () => void;
  onSelectTrack: (idx: number) => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
}

function fmtSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MusicApp: React.FC<MusicAppProps> = ({
  isDark,
  palette,
  tracks,
  currentTrackIdx,
  isPlaying,
  progressSec,
  volume,
  onTogglePlay,
  onSelectTrack,
  onNextTrack,
  onPrevTrack,
}) => {
  const tokens = isDark ? palette.dark : palette.light;
  const track = tracks[currentTrackIdx];
  const pct = Math.min(100, (progressSec / track.durationSec) * 100);

  return (
    <div
      className="h-full overflow-y-auto no-scrollbar px-4 pt-2 pb-8 flex flex-col gap-5"
      style={{ color: tokens.onSurface }}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Flow Audio</h1>
          <p className="text-xs" style={{ color: tokens.onSurfaceVariant }}>
            Ambient synth engine · Dynamic Capsule sync
          </p>
        </div>
        <div
          className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-full"
          style={{ backgroundColor: tokens.surfaceContainer }}
        >
          <Volume2 className="w-3.5 h-3.5" style={{ color: tokens.primary }} />
          <span>{volume}%</span>
        </div>
      </div>

      {/* Album Artwork Stage */}
      <div
        className="rounded-[32px] p-5 flex flex-col items-center text-center border relative overflow-hidden"
        style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
      >
        <motion.div
          animate={{ rotate: isPlaying ? 360 : 0 }}
          transition={
            isPlaying
              ? { repeat: Infinity, duration: 14, ease: 'linear' }
              : { duration: 0.4 }
          }
          className="w-36 h-36 rounded-[36px] flex items-center justify-center shadow-xl mb-4"
          style={{
            background: `linear-gradient(135deg, ${track.accentColor}, ${tokens.primaryContainer})`,
          }}
        >
          <Disc3 className="w-16 h-16 text-white/90" />
        </motion.div>

        <h2 className="text-lg font-display font-bold">{track.title}</h2>
        <p className="text-xs mt-0.5" style={{ color: tokens.onSurfaceVariant }}>
          {track.artist} · {track.album}
        </p>

        {/* Scrubber Bar */}
        <div className="w-full mt-5">
          <div
            className="w-full h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: tokens.surfaceContainerHigh }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: tokens.primary }}
            />
          </div>
          <div
            className="flex items-center justify-between text-[11px] font-mono mt-1.5"
            style={{ color: tokens.onSurfaceVariant }}
          >
            <span>{fmtSec(progressSec)}</span>
            <span>{fmtSec(track.durationSec)}</span>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center justify-center gap-5 mt-3">
          <button
            type="button"
            onClick={onPrevTrack}
            className="w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-90"
            style={{ backgroundColor: tokens.surfaceContainerHigh }}
            aria-label="Previous track"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-90"
            style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            className="w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-90"
            style={{ backgroundColor: tokens.surfaceContainerHigh }}
            aria-label="Next track"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Track Queue */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold px-1" style={{ color: tokens.onSurfaceVariant }}>
          Up Next
        </p>
        {tracks.map((item, idx) => {
          const active = idx === currentTrackIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTrack(idx)}
              className="flex items-center justify-between px-4 py-3 rounded-[20px] border text-left transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: active ? tokens.primaryContainer : tokens.surfaceContainer,
                color: active ? tokens.onPrimaryContainer : tokens.onSurface,
                borderColor: tokens.outline,
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl shrink-0"
                  style={{ backgroundColor: item.accentColor }}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{item.title}</p>
                  <p className="text-[11px] opacity-75 truncate">{item.artist}</p>
                </div>
              </div>
              <span className="font-mono text-xs opacity-75">{fmtSec(item.durationSec)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
