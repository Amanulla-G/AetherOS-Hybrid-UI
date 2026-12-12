import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import { ArrowRight, Camera, CloudSun, Flashlight, Lock, Music2, Pause } from 'lucide-react';
import { MusicTrack, OSNotification } from '../../types/os';

interface LockScreenProps {
  timeHours: string;
  timeMinutes: string;
  dateStr: string;
  notifications: OSNotification[];
  flashlightOn: boolean;
  onToggleFlashlight: () => void;
  onOpenCameraFromLock: () => void;
  onUnlock: () => void;
  isPlaying: boolean;
  currentTrack: MusicTrack;
  onTogglePlay: () => void;
  springConfig: { stiffness: number; damping: number; mass: number };
}

export const LockScreen: React.FC<LockScreenProps> = ({
  timeHours,
  timeMinutes,
  dateStr,
  notifications,
  flashlightOn,
  onToggleFlashlight,
  onOpenCameraFromLock,
  onUnlock,
  isPlaying,
  currentTrack,
  onTogglePlay,
  springConfig,
}) => {
  const slideX = useMotionValue(0);
  const progressOpacity = useTransform(slideX, [0, 140], [1, 0.2]);
  const [unlocking, setUnlocking] = useState(false);

  const handleDragEnd = (
    _: unknown,
    info: { offset: { x: number }; velocity: { x: number } }
  ) => {
    if (info.offset.x > 110 || info.velocity.x > 400) {
      setUnlocking(true);
      animate(slideX, 190, {
        type: 'spring',
        stiffness: springConfig.stiffness,
        damping: springConfig.damping,
      });
      setTimeout(onUnlock, 160);
    } else {
      animate(slideX, 0, {
        type: 'spring',
        stiffness: springConfig.stiffness,
        damping: springConfig.damping,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.08 }}
      transition={{
        type: 'spring',
        stiffness: springConfig.stiffness,
        damping: springConfig.damping,
      }}
      className="absolute inset-0 z-30 flex flex-col justify-between px-6 pt-14 pb-6 text-white select-none"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/65" />

      {/* Asymmetric Editorial Clock & Weather Lockup */}
      <div className="relative z-10 flex items-start justify-between mt-3">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-xs font-medium text-white/80 mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>{dateStr}</span>
          </div>
          <div
            className="font-display font-extrabold tracking-tighter leading-[0.84] text-[74px]"
            style={{ textShadow: '0 6px 28px rgba(0,0,0,0.32)' }}
          >
            <div>{timeHours}</div>
            <div className="text-teal-300/95">{timeMinutes}</div>
          </div>
        </div>

        <div className="flex flex-col items-end text-right pt-6 gap-2">
          <div className="px-3 py-2 rounded-2xl bg-black/35 backdrop-blur-xl border border-white/15 flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-amber-300" />
            <span className="font-mono text-sm font-bold">21°C</span>
          </div>
          <span className="text-[11px] text-white/75">San Francisco · Clear</span>
        </div>
      </div>

      {/* Live Media & Notification Deck */}
      <div className="relative z-10 flex flex-col gap-2.5 my-auto pt-4">
        {isPlaying && (
          <div className="rounded-2xl bg-neutral-950/60 backdrop-blur-2xl border border-white/15 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: currentTrack.accentColor }}
              >
                <Music2 className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{currentTrack.title}</p>
                <p className="text-[11px] text-white/70 truncate">{currentTrack.artist}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onTogglePlay}
              className="w-9 h-9 rounded-xl bg-white text-neutral-950 flex items-center justify-center shrink-0 hover:bg-neutral-200 transition-colors"
              aria-label="Pause music"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        )}

        {notifications.slice(0, 2).map((notif) => (
          <div
            key={notif.id}
            className="rounded-2xl bg-neutral-950/50 backdrop-blur-2xl border border-white/12 px-4 py-3 text-left"
          >
            <div className="flex items-center justify-between text-[11px] text-white/70 mb-0.5">
              <span className="font-semibold text-teal-300">{notif.appName}</span>
              <span className="font-mono">{notif.timestamp}</span>
            </div>
            <p className="text-xs font-semibold text-white">{notif.title}</p>
            <p className="text-[11px] text-white/80 line-clamp-1 mt-0.5">{notif.body}</p>
          </div>
        ))}
      </div>

      {/* Original Horizontal Slide-to-Unlock Track + Quick Hardware Triggers */}
      <div className="relative z-10 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleFlashlight}
          className={`w-12 h-12 rounded-2xl backdrop-blur-xl border flex items-center justify-center shrink-0 transition-all active:scale-90 ${
            flashlightOn
              ? 'bg-amber-300 text-neutral-950 border-amber-200'
              : 'bg-black/45 text-white border-white/15 hover:bg-black/60'
          }`}
          aria-label="Toggle flashlight"
        >
          <Flashlight className="w-5 h-5" />
        </button>

        {/* Horizontal Slide Rail */}
        <div className="relative flex-1 h-12 rounded-2xl bg-black/45 backdrop-blur-2xl border border-white/18 p-1 flex items-center overflow-hidden">
          <motion.span
            style={{ opacity: progressOpacity }}
            className="w-full text-center text-xs font-medium text-white/80 pl-6 pointer-events-none"
          >
            {unlocking ? 'Unlocking...' : 'Slide to enter'}
          </motion.span>
          <motion.button
            type="button"
            style={{ x: slideX }}
            drag="x"
            dragConstraints={{ left: 0, right: 170 }}
            dragElastic={0.05}
            onDragEnd={handleDragEnd}
            onClick={onUnlock}
            className="absolute left-1 w-10 h-10 rounded-xl bg-white text-neutral-950 flex items-center justify-center shadow-md cursor-grab active:cursor-grabbing"
            aria-label="Slide to unlock"
          >
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        <button
          type="button"
          onClick={onOpenCameraFromLock}
          className="w-12 h-12 rounded-2xl bg-black/45 hover:bg-black/60 backdrop-blur-xl border border-white/15 text-white flex items-center justify-center shrink-0 transition-all active:scale-90"
          aria-label="Open camera"
        >
          <Camera className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
};
