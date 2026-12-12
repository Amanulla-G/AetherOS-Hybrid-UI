import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Columns2, Music2, Pause, PhoneOff, Play, SkipForward, Timer } from 'lucide-react';
import { MusicTrack, OSNotification } from '../../types/os';

interface DynamicCapsuleProps {
  isPlaying: boolean;
  currentTrack: MusicTrack;
  timerRunning: boolean;
  timerSeconds: number;
  callActive: boolean;
  callContact: string;
  callSeconds: number;
  transientNotif: OSNotification | null;
  expanded: boolean;
  onToggleExpand: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onEndCall: () => void;
  onOpenMusicApp: () => void;
  onOpenClockApp: () => void;
  onToggleSplitHint?: () => void;
  springConfig: { stiffness: number; damping: number; mass: number };
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DynamicCapsule: React.FC<DynamicCapsuleProps> = ({
  isPlaying,
  currentTrack,
  timerRunning,
  timerSeconds,
  callActive,
  callContact,
  callSeconds,
  transientNotif,
  expanded,
  onToggleExpand,
  onTogglePlay,
  onNextTrack,
  onEndCall,
  onOpenMusicApp,
  onOpenClockApp,
  springConfig,
}) => {
  const hasLiveActivity =
    callActive || isPlaying || timerRunning || transientNotif !== null;

  const activeMode = callActive
    ? 'call'
    : transientNotif
    ? 'notification'
    : isPlaying
    ? 'music'
    : timerRunning
    ? 'timer'
    : 'idle';

  if (!hasLiveActivity) {
    return (
      <div className="w-3 h-3 rounded-full bg-neutral-950 ring-1 ring-white/15 flex items-center justify-center">
        <div className="w-1 h-1 rounded-full bg-teal-400/50" />
      </div>
    );
  }

  return (
    <div className="relative z-50 flex justify-center w-full pointer-events-none">
      <motion.div
        layout
        transition={{
          type: 'spring',
          stiffness: springConfig.stiffness,
          damping: springConfig.damping,
          mass: springConfig.mass,
        }}
        onClick={onToggleExpand}
        className={`pointer-events-auto cursor-pointer bg-neutral-950/90 backdrop-blur-2xl text-white border border-white/15 shadow-xl overflow-hidden select-none ${
          expanded
            ? 'w-[336px] rounded-[22px] p-3.5 mt-1'
            : 'h-[26px] px-3 rounded-lg flex items-center gap-2.5 max-w-[235px]'
        }`}
      >
        {!expanded && (
          <motion.div
            key={`ribbon-${activeMode}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-[11px] font-medium whitespace-nowrap w-full"
          >
            {activeMode === 'call' && (
              <>
                <Columns2 className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{callContact}</span>
                <span className="font-mono text-emerald-300 ml-auto">
                  {formatSec(callSeconds)}
                </span>
              </>
            )}

            {activeMode === 'notification' && transientNotif && (
              <>
                <Bell className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="truncate">
                  {transientNotif.title} · {transientNotif.body}
                </span>
              </>
            )}

            {activeMode === 'music' && (
              <>
                <div className="flex items-end gap-[2px] h-2.5 shrink-0">
                  {[0.55, 1, 0.7, 0.9].map((h, i) => (
                    <motion.span
                      key={i}
                      animate={{ height: ['30%', `${h * 100}%`, '35%'] }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.6 + i * 0.12,
                        ease: 'easeInOut',
                      }}
                      className="w-[2px] rounded-full bg-teal-400"
                    />
                  ))}
                </div>
                <span className="truncate">{currentTrack.title}</span>
              </>
            )}

            {activeMode === 'timer' && (
              <>
                <Timer className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="font-mono text-amber-200">{formatSec(timerSeconds)}</span>
              </>
            )}
          </motion.div>
        )}

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {activeMode === 'call' && (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-emerald-300 font-medium">Voice Link</p>
                    <p className="text-sm font-semibold">{callContact}</p>
                    <p className="text-xs font-mono text-neutral-400">
                      {formatSec(callSeconds)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onEndCall}
                    className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <PhoneOff className="w-3.5 h-3.5" />
                    End
                  </button>
                </div>
              )}

              {activeMode === 'notification' && transientNotif && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-neutral-400">
                      {transientNotif.appName} · {transientNotif.timestamp}
                    </p>
                    <p className="text-xs font-semibold truncate">{transientNotif.title}</p>
                    <p className="text-xs text-neutral-300 line-clamp-2 mt-0.5">
                      {transientNotif.body}
                    </p>
                  </div>
                </div>
              )}

              {activeMode === 'music' && (
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onOpenMusicApp}
                    className="flex items-center gap-3 min-w-0 text-left flex-1"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: currentTrack.accentColor }}
                    >
                      <Music2 className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{currentTrack.title}</p>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {currentTrack.artist}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      className="w-8 h-8 rounded-xl bg-white text-neutral-950 flex items-center justify-center hover:bg-neutral-200 transition-colors"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onNextTrack}
                      className="w-8 h-8 rounded-xl bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors"
                      aria-label="Next track"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {activeMode === 'timer' && (
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onOpenClockApp}
                    className="flex items-center gap-3 text-left"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                      <Timer className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] text-neutral-400">Focus Sprint</p>
                      <p className="text-sm font-mono font-semibold text-amber-200">
                        {formatSec(timerSeconds)}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenClockApp}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-medium transition-colors"
                  >
                    Inspect
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
