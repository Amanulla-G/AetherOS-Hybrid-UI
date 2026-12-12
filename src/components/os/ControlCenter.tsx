import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bluetooth,
  CheckCheck,
  Flashlight,
  Lock,
  Moon,
  Music2,
  Pause,
  Plane,
  Play,
  Radio,
  RotateCw,
  Settings,
  Signal,
  SkipForward,
  Sun,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import {
  AppId,
  MaterialPalette,
  MusicTrack,
  OSNotification,
  QuickSettingsState,
} from '../../types/os';

interface ControlCenterProps {
  isDark: boolean;
  palette: MaterialPalette;
  quickSettings: QuickSettingsState;
  brightness: number;
  volume: number;
  isPlaying: boolean;
  currentTrack: MusicTrack;
  notifications: OSNotification[];
  onDismissNotif: (id: string) => void;
  onClearNotifs: () => void;
  onOpenApp: (id: AppId) => void;
  onToggleSetting: (key: keyof QuickSettingsState) => void;
  onToggleDark: () => void;
  onChangeBrightness: (val: number) => void;
  onChangeVolume: (val: number) => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onLockPhone: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
  springConfig: { stiffness: number; damping: number; mass: number };
}

interface HorizontalSliderProps {
  value: number;
  onChange: (val: number) => void;
  icon: React.ReactNode;
  label: string;
  accentColor: string;
}

const HorizontalDragSlider: React.FC<HorizontalSliderProps> = ({
  value,
  onChange,
  icon,
  label,
  accentColor,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    const clamped = Math.max(10, Math.min(100, Math.round(ratio * 100)));
    onChange(clamped);
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) {
          updateFromClientX(e.clientX);
        }
      }}
      className="relative h-11 rounded-2xl overflow-hidden cursor-ew-resize select-none touch-none bg-white/12 border border-white/15 flex items-center justify-between px-3.5"
      role="slider"
      aria-label={label}
      aria-valuemin={10}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div
        className="absolute inset-y-0 left-0 transition-[width] duration-75"
        style={{ width: `${value}%`, backgroundColor: accentColor }}
      />
      <div className="relative z-10 flex items-center gap-2 text-white pointer-events-none">
        {icon}
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <span className="relative z-10 font-mono text-xs font-bold text-white pointer-events-none">
        {value}%
      </span>
    </div>
  );
};

export const ControlCenter: React.FC<ControlCenterProps> = ({
  isDark,
  palette,
  quickSettings,
  brightness,
  volume,
  isPlaying,
  currentTrack,
  notifications,
  onDismissNotif,
  onClearNotifs,
  onOpenApp,
  onToggleSetting,
  onToggleDark,
  onChangeBrightness,
  onChangeVolume,
  onTogglePlay,
  onNextTrack,
  onLockPhone,
  onOpenSettings,
  onClose,
  springConfig,
}) => {
  const tokens = isDark ? palette.dark : palette.light;

  const chips: {
    key: string;
    label: string;
    active: boolean;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      key: 'wifi',
      label: 'Wi-Fi',
      active: quickSettings.wifi && !quickSettings.airplane,
      icon: <Wifi className="w-4 h-4" />,
      onClick: () => onToggleSetting('wifi'),
    },
    {
      key: 'bt',
      label: 'Bluetooth',
      active: quickSettings.bluetooth,
      icon: <Bluetooth className="w-4 h-4" />,
      onClick: () => onToggleSetting('bluetooth'),
    },
    {
      key: 'cell',
      label: '5G Data',
      active: quickSettings.cellular && !quickSettings.airplane,
      icon: <Signal className="w-4 h-4" />,
      onClick: () => onToggleSetting('cellular'),
    },
    {
      key: 'theme',
      label: isDark ? 'Dark' : 'Light',
      active: isDark,
      icon: isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />,
      onClick: onToggleDark,
    },
    {
      key: 'focus',
      label: 'Focus',
      active: quickSettings.focusMode,
      icon: <Moon className="w-4 h-4" />,
      onClick: () => onToggleSetting('focusMode'),
    },
    {
      key: 'torch',
      label: 'Torch',
      active: quickSettings.flashlight,
      icon: <Flashlight className="w-4 h-4" />,
      onClick: () => onToggleSetting('flashlight'),
    },
    {
      key: 'hotspot',
      label: 'Hotspot',
      active: quickSettings.hotspot,
      icon: <Radio className="w-4 h-4" />,
      onClick: () => onToggleSetting('hotspot'),
    },
    {
      key: 'plane',
      label: 'Flight',
      active: quickSettings.airplane,
      icon: <Plane className="w-4 h-4" />,
      onClick: () => onToggleSetting('airplane'),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="absolute inset-0 z-50 bg-neutral-950/80 backdrop-blur-3xl flex flex-col justify-between p-4 pt-12 text-white"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        transition={{
          type: 'spring',
          stiffness: springConfig.stiffness,
          damping: springConfig.damping,
          mass: springConfig.mass,
        }}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col gap-3.5 h-full overflow-hidden"
      >
        {/* Unified Pulse Header */}
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-base font-display font-bold">Unified Pulse</h2>
            <p className="text-[11px] text-white/60">
              Controls &amp; alerts in one place
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onLockPhone}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Lock device"
            >
              <Lock className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Matrix 4x2 Tile Grid */}
        <div className="grid grid-cols-4 gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={c.onClick}
              className="py-2.5 px-1.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95"
              style={{
                backgroundColor: c.active ? tokens.primary : 'rgba(255,255,255,0.08)',
                color: c.active ? tokens.onPrimary : '#FFFFFF',
                borderColor: c.active ? 'transparent' : 'rgba(255,255,255,0.12)',
              }}
            >
              {c.icon}
              <span className="text-[10px] font-semibold truncate max-w-full">
                {c.label}
              </span>
            </button>
          ))}
        </div>

        {/* Horizontal Ergonomic Sliders */}
        <div className="flex flex-col gap-2">
          <HorizontalDragSlider
            value={brightness}
            onChange={onChangeBrightness}
            icon={<Sun className="w-4 h-4" />}
            label="Luminance"
            accentColor={tokens.primary}
          />
          <HorizontalDragSlider
            value={volume}
            onChange={onChangeVolume}
            icon={<Volume2 className="w-4 h-4" />}
            label="Audio Level"
            accentColor={tokens.primary}
          />
        </div>

        {/* Live Media Strip */}
        <div className="rounded-2xl p-3 bg-white/10 border border-white/12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: currentTrack.accentColor }}
            >
              <Music2 className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{currentTrack.title}</p>
              <p className="text-[11px] text-white/65 truncate">{currentTrack.artist}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onTogglePlay}
              className="w-8 h-8 rounded-xl bg-white text-neutral-950 flex items-center justify-center"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={onNextTrack}
              className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center"
              aria-label="Next"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Unified Notifications Feed */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold text-white/75">
            Recent Alerts ({notifications.length})
          </span>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={onClearNotifs}
              className="text-[11px] font-medium text-teal-300 flex items-center gap-1 hover:underline"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Clear all
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-2 pb-2">
          <AnimatePresence initial={false}>
            {notifications.length === 0 ? (
              <p className="text-xs text-white/50 text-center py-6">
                No unread alerts
              </p>
            ) : (
              notifications.map((n) => (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 60 }}
                  onClick={() => {
                    onOpenApp(n.appId);
                    onClose();
                  }}
                  className="rounded-2xl p-3 bg-white/8 hover:bg-white/12 border border-white/10 cursor-pointer flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-teal-300 font-semibold">
                      {n.appName} · {n.timestamp}
                    </p>
                    <p className="text-xs font-semibold truncate">{n.title}</p>
                    <p className="text-[11px] text-white/75 line-clamp-1">{n.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDismissNotif(n.id);
                    }}
                    className="w-6 h-6 rounded-lg hover:bg-white/15 flex items-center justify-center shrink-0"
                    aria-label="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => onToggleSetting('autoRotate')}
          className="text-[11px] text-white/55 flex items-center justify-center gap-1.5 pb-1"
        >
          <RotateCw className="w-3 h-3" />
          <span>Orientation: {quickSettings.autoRotate ? 'Adaptive' : 'Locked'}</span>
        </button>
      </motion.div>
    </motion.div>
  );
};
