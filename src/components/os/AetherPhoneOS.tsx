import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Columns2, Layers, X } from 'lucide-react';
import {
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_THREADS,
  MATERIAL_PALETTES,
  MUSIC_TRACKS,
  SPRING_PROFILES,
  SYSTEM_APPS,
} from '../../data/osDefaults';
import {
  AppId,
  LauncherStyleId,
  MaterialSeedId,
  MessageThread,
  NoteItem,
  OSNotification,
  QuickSettingsState,
  SpringProfileId,
} from '../../types/os';
import { soundEngine } from '../../utils/soundEngine';
import { StatusBar } from './StatusBar';
import { LockScreen } from './LockScreen';
import { KineticLauncher } from './KineticLauncher';
import { ControlCenter } from './ControlCenter';
import { AppSwitcher } from './AppSwitcher';
import { SettingsApp } from '../apps/SettingsApp';
import { NotesApp } from '../apps/NotesApp';
import { ClockApp } from '../apps/ClockApp';
import { CalculatorApp } from '../apps/CalculatorApp';
import { MusicApp } from '../apps/MusicApp';
import { MessagesApp } from '../apps/MessagesApp';
import { PhoneApp } from '../apps/PhoneApp';
import {
  CameraApp,
  GalleryApp,
  WeatherApp,
} from '../apps/GalleryWeatherCameraApps';

interface AetherPhoneOSProps {
  isDark: boolean;
  onToggleDark: () => void;
  seedId: MaterialSeedId;
  onSelectSeed: (id: MaterialSeedId) => void;
  springId: SpringProfileId;
  onSelectSpring: (id: SpringProfileId) => void;
  launcherStyle: LauncherStyleId;
  onSelectLauncherStyle: (id: LauncherStyleId) => void;
  useMaterialIcons: boolean;
  onToggleMaterialIcons: () => void;
  isFullscreenMobile: boolean;
  externalTriggerRef?: React.MutableRefObject<{
    lock: () => void;
    unlock: () => void;
    openApp: (id: AppId) => void;
    goHome: () => void;
    openNotifications: () => void;
    openControlCenter: () => void;
    openSwitcher: () => void;
    triggerSampleNotification: () => void;
    toggleMusic: () => void;
    startFocusTimer: () => void;
  } | null>;
}

const NOTES_STORAGE_KEY = 'aether_os_notes_v1';

export const AetherPhoneOS: React.FC<AetherPhoneOSProps> = ({
  isDark,
  onToggleDark,
  seedId,
  onSelectSeed,
  springId,
  onSelectSpring,
  launcherStyle,
  onSelectLauncherStyle,
  useMaterialIcons,
  onToggleMaterialIcons,
  isFullscreenMobile,
  externalTriggerRef,
}) => {
  const palette = MATERIAL_PALETTES[seedId];
  const tokens = isDark ? palette.dark : palette.light;
  const springConfig = SPRING_PROFILES[springId];

  // Live Clock
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  // Core Navigation + Split-Screen State
  const [isLocked, setIsLocked] = useState(false);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [splitApp, setSplitApp] = useState<AppId | null>(null);
  const [splitRatio, setSplitRatio] = useState<number>(50);
  const [recentApps, setRecentApps] = useState<AppId[]>(['music', 'notes', 'weather']);
  const [pulseOpen, setPulseOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [capsuleExpanded, setCapsuleExpanded] = useState(false);

  // Edge Predictive Back Gesture
  const [backSwipeProgress, setBackSwipeProgress] = useState(0);
  const backDragStartX = useRef<number | null>(null);

  // Quick Matrix & Display
  const [quickSettings, setQuickSettings] = useState<QuickSettingsState>({
    wifi: true,
    bluetooth: true,
    cellular: true,
    airplane: false,
    flashlight: false,
    focusMode: false,
    hotspot: false,
    autoRotate: true,
  });
  const [brightness, setBrightness] = useState(94);
  const [volume, setVolume] = useState(72);

  // Notifications & Horizon Live Toast
  const [notifications, setNotifications] = useState<OSNotification[]>(INITIAL_NOTIFICATIONS);
  const [transientNotif, setTransientNotif] = useState<OSNotification | null>(null);

  // Persisted Notes
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as NoteItem[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_NOTES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }, [notes]);

  // Messages
  const [threads, setThreads] = useState<MessageThread[]>(INITIAL_THREADS);

  // Music Player
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [musicProgress, setMusicProgress] = useState(24);
  const currentTrack = MUSIC_TRACKS[currentTrackIdx];

  useEffect(() => {
    if (!isPlaying) {
      soundEngine.stopAmbient();
      return;
    }
    soundEngine.startAmbientChord(currentTrack.chord, volume / 100);
    const id = window.setInterval(() => {
      setMusicProgress((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          setCurrentTrackIdx((i) => (i + 1) % MUSIC_TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => {
      window.clearInterval(id);
      soundEngine.stopAmbient();
    };
  }, [isPlaying, currentTrack, volume]);

  // Focus Timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(1500);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Active Phone Call
  const [callActive, setCallActive] = useState(false);
  const [callContact, setCallContact] = useState('Maya Lin');
  const [callSeconds, setCallSeconds] = useState(0);

  useEffect(() => {
    if (!callActive) return;
    const id = window.setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [callActive]);

  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);

  const openApp = useCallback((appId: AppId) => {
    setIsLocked(false);
    setPulseOpen(false);
    setSwitcherOpen(false);
    setCapsuleExpanded(false);
    setSplitApp(null);
    setActiveApp(appId);
    setRecentApps((prev) => [appId, ...prev.filter((id) => id !== appId)].slice(0, 6));
  }, []);

  const openSplitScreen = useCallback((topApp: AppId, bottomApp: AppId) => {
    setIsLocked(false);
    setPulseOpen(false);
    setSwitcherOpen(false);
    setCapsuleExpanded(false);
    setActiveApp(topApp);
    setSplitApp(bottomApp);
    setSplitRatio(50);
    setRecentApps((prev) =>
      [topApp, bottomApp, ...prev.filter((id) => id !== topApp && id !== bottomApp)].slice(0, 6)
    );
  }, []);

  const goHome = useCallback(() => {
    setPulseOpen(false);
    setSwitcherOpen(false);
    setCapsuleExpanded(false);
    setActiveApp(null);
    setSplitApp(null);
  }, []);

  const triggerSampleNotification = useCallback(() => {
    const samples: Omit<OSNotification, 'id'>[] = [
      {
        appId: 'messages',
        appName: 'Messages',
        title: 'Sora Takahashi',
        body: 'Just arrived at the studio—bringing cold brew!',
        timestamp: 'Now',
        group: 'Priority',
        unread: true,
      },
      {
        appId: 'weather',
        appName: 'Weather',
        title: 'Sunset Advisory',
        body: 'Golden hour begins in 25 minutes · Clear coastal visibility.',
        timestamp: 'Now',
        group: 'Updates',
        unread: true,
      },
      {
        appId: 'notes',
        appName: 'Keep Notes',
        title: 'Sync Complete',
        body: 'Your pinned notes are backed up on this device.',
        timestamp: 'Now',
        group: 'Updates',
        unread: true,
      },
    ];
    const pick = samples[Math.floor(Math.random() * samples.length)];
    const created: OSNotification = { ...pick, id: `notif-${Date.now()}` };
    setNotifications((prev) => [created, ...prev]);
    setTransientNotif(created);
    setTimeout(() => {
      setTransientNotif((curr) => (curr?.id === created.id ? null : curr));
    }, 3600);
  }, []);

  useEffect(() => {
    if (!externalTriggerRef) return;
    externalTriggerRef.current = {
      lock: () => {
        setPulseOpen(false);
        setSwitcherOpen(false);
        setIsLocked(true);
      },
      unlock: () => setIsLocked(false),
      openApp,
      goHome,
      openNotifications: () => {
        setSwitcherOpen(false);
        setPulseOpen(true);
      },
      openControlCenter: () => {
        setSwitcherOpen(false);
        setPulseOpen(true);
      },
      openSwitcher: () => {
        setIsLocked(false);
        setPulseOpen(false);
        setSwitcherOpen(true);
      },
      triggerSampleNotification,
      toggleMusic: () => setIsPlaying((p) => !p),
      startFocusTimer: () => {
        setTimerSeconds((s) => (s === 0 ? 1500 : s));
        setTimerRunning((r) => !r);
      },
    };
  }, [externalTriggerRef, goHome, openApp, triggerSampleNotification]);

  const handleToggleQuickSetting = (key: keyof QuickSettingsState) => {
    setQuickSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddQuickNote = (text: string) => {
    const created: NoteItem = {
      id: `note-${Date.now()}`,
      title: text,
      content: 'Captured from Command Bar.',
      updatedAt: 'Just now',
      pinned: true,
      tint: 'sage',
    };
    setNotes((prev) => [created, ...prev]);
  };

  const handleSaveNote = (note: NoteItem) => {
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === note.id);
      if (exists) return prev.map((n) => (n.id === note.id ? note : n));
      return [note, ...prev];
    });
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const timeNow = `${hours}:${minutes}`;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastActive: timeNow,
              messages: [
                ...t.messages,
                { id: `msg-${Date.now()}`, sender: 'me', text, time: timeNow },
              ],
            }
          : t
      )
    );
  };

  const renderAppContent = (id: AppId) => {
    switch (id) {
      case 'settings':
        return (
          <SettingsApp
            isDark={isDark}
            palette={palette}
            seedId={seedId}
            springId={springId}
            launcherStyle={launcherStyle}
            useMaterialIcons={useMaterialIcons}
            onSelectSeed={onSelectSeed}
            onToggleDark={onToggleDark}
            onSelectSpring={onSelectSpring}
            onSelectLauncherStyle={onSelectLauncherStyle}
            onToggleMaterialIcons={onToggleMaterialIcons}
          />
        );
      case 'notes':
        return (
          <NotesApp
            isDark={isDark}
            palette={palette}
            notes={notes}
            onSaveNote={handleSaveNote}
            onDeleteNote={(noteId) => setNotes((p) => p.filter((n) => n.id !== noteId))}
            onTogglePin={(noteId) =>
              setNotes((p) =>
                p.map((n) => (n.id === noteId ? { ...n, pinned: !n.pinned } : n))
              )
            }
          />
        );
      case 'clock':
        return (
          <ClockApp
            isDark={isDark}
            palette={palette}
            timeStr={timeStr}
            dateStr={dateStr}
            timerRunning={timerRunning}
            timerSeconds={timerSeconds}
            onStartTimer={() => {
              setTimerSeconds((s) => (s === 0 ? 1500 : s));
              setTimerRunning(true);
            }}
            onPauseTimer={() => setTimerRunning(false)}
            onResetTimer={(sec = 1500) => {
              setTimerRunning(false);
              setTimerSeconds(sec);
            }}
          />
        );
      case 'calculator':
        return <CalculatorApp isDark={isDark} palette={palette} />;
      case 'music':
        return (
          <MusicApp
            isDark={isDark}
            palette={palette}
            tracks={MUSIC_TRACKS}
            currentTrackIdx={currentTrackIdx}
            isPlaying={isPlaying}
            progressSec={musicProgress}
            volume={volume}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onSelectTrack={(idx) => {
              setCurrentTrackIdx(idx);
              setMusicProgress(0);
              setIsPlaying(true);
            }}
            onNextTrack={() => {
              setCurrentTrackIdx((i) => (i + 1) % MUSIC_TRACKS.length);
              setMusicProgress(0);
            }}
            onPrevTrack={() => {
              setCurrentTrackIdx(
                (i) => (i - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length
              );
              setMusicProgress(0);
            }}
          />
        );
      case 'messages':
        return (
          <MessagesApp
            isDark={isDark}
            palette={palette}
            threads={threads}
            onSendMessage={handleSendMessage}
          />
        );
      case 'phone':
        return (
          <PhoneApp
            isDark={isDark}
            palette={palette}
            callActive={callActive}
            callContact={callContact}
            callSeconds={callSeconds}
            onStartCall={(contact) => {
              setCallContact(contact);
              setCallSeconds(0);
              setCallActive(true);
            }}
            onEndCall={() => {
              setCallActive(false);
              setCallSeconds(0);
            }}
          />
        );
      case 'gallery':
        return (
          <GalleryApp
            isDark={isDark}
            palette={palette}
            activeSeed={seedId}
            capturedPhotos={capturedPhotos}
            onSetWallpaper={(seed) => onSelectSeed(seed)}
          />
        );
      case 'weather':
        return <WeatherApp isDark={isDark} palette={palette} />;
      case 'camera':
        return (
          <CameraApp
            onCapturePhoto={(url) => setCapturedPhotos((prev) => [url, ...prev])}
            onOpenGallery={() => openApp('gallery')}
          />
        );
    }
  };

  const statusBarLightText =
    isLocked ||
    activeApp === null ||
    activeApp === 'camera' ||
    pulseOpen ||
    switcherOpen ||
    isDark;

  const brightnessOverlayOpacity = ((100 - brightness) / 100) * 0.62;
  const appViewportRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className={`relative flex items-center justify-center ${
        isFullscreenMobile ? 'w-full h-[100dvh]' : 'w-full max-w-[420px]'
      }`}
    >
      {/* Original Architectural Hardware Chassis (Distinct Chamfered Frame) */}
      {!isFullscreenMobile && (
        <>
          <div className="pointer-events-none absolute -left-[3px] top-[160px] w-[4px] h-[44px] rounded-l-sm bg-neutral-500/80" />
          <div className="pointer-events-none absolute -left-[3px] top-[214px] w-[4px] h-[44px] rounded-l-sm bg-neutral-500/80" />
          <div className="pointer-events-none absolute -right-[3px] top-[185px] w-[4px] h-[64px] rounded-r-sm bg-teal-400/70" />
        </>
      )}

      <div
        className={`relative overflow-hidden select-none flex flex-col ${
          isFullscreenMobile
            ? 'w-full h-[100dvh] rounded-none'
            : 'w-full max-w-[404px] h-[820px] max-h-[88vh] rounded-[42px] border-[8px] border-neutral-950 ring-2 ring-neutral-500/50 shadow-[0_36px_96px_-20px_rgba(0,0,0,0.62)]'
        }`}
        style={{ backgroundColor: tokens.surface }}
      >
        {/* Wallpaper Canvas */}
        <img
          src={palette.wallpaperUrl}
          alt={palette.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-all duration-500"
          style={{
            transform: activeApp || switcherOpen ? 'scale(1.06)' : 'scale(1)',
            filter:
              activeApp || pulseOpen || switcherOpen
                ? 'blur(20px) brightness(0.84)'
                : 'none',
          }}
        />

        {/* Flashlight Glow */}
        {quickSettings.flashlight && (
          <div className="pointer-events-none absolute inset-0 z-[60] ring-4 ring-inset ring-amber-200/80 shadow-[inset_0_0_55px_rgba(254,243,199,0.5)]" />
        )}

        {/* Unified Status Bar + Horizon Live Strip */}
        <StatusBar
          timeStr={timeStr}
          lightText={statusBarLightText}
          quickSettings={quickSettings}
          batteryLevel={88}
          onPullUnifiedPulse={() => setPulseOpen(true)}
          isPlaying={isPlaying}
          currentTrack={currentTrack}
          timerRunning={timerRunning}
          timerSeconds={timerSeconds}
          callActive={callActive}
          callContact={callContact}
          callSeconds={callSeconds}
          transientNotif={transientNotif}
          capsuleExpanded={capsuleExpanded}
          onToggleCapsule={() => setCapsuleExpanded((e) => !e)}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onNextTrack={() => {
            setCurrentTrackIdx((i) => (i + 1) % MUSIC_TRACKS.length);
            setMusicProgress(0);
          }}
          onEndCall={() => {
            setCallActive(false);
            setCallSeconds(0);
          }}
          onOpenMusicApp={() => openApp('music')}
          onOpenClockApp={() => openApp('clock')}
          springConfig={springConfig}
        />

        {/* Main Content Stage */}
        <div className="relative flex-1 overflow-hidden flex flex-col">
          <KineticLauncher
            apps={SYSTEM_APPS}
            isDark={isDark}
            palette={palette}
            launcherStyle={launcherStyle}
            useMaterialIcons={useMaterialIcons}
            dateStr={dateStr}
            timeStr={timeStr}
            now={now}
            isPlaying={isPlaying}
            currentTrack={currentTrack}
            timerRunning={timerRunning}
            timerSeconds={timerSeconds}
            notes={notes}
            onOpenApp={openApp}
            onOpenSplitScreen={openSplitScreen}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onAddQuickNote={handleAddQuickNote}
            springConfig={springConfig}
          />

          {/* Active App / Split-Screen Multitasking Layer */}
          <AnimatePresence>
            {activeApp && (
              <motion.div
                key={`${activeApp}-${splitApp ?? 'single'}`}
                initial={{ opacity: 0, scale: 0.9, y: 36 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 40 }}
                transition={{
                  type: 'spring',
                  stiffness: springConfig.stiffness,
                  damping: springConfig.damping,
                  mass: springConfig.mass,
                }}
                className="absolute inset-0 z-20 flex flex-col overflow-hidden"
                style={{
                  backgroundColor: activeApp === 'camera' && !splitApp ? '#0a0a0a' : tokens.surface,
                }}
              >
                {/* Predictive Back Edge Gesture */}
                <div
                  onPointerDown={(e) => {
                    backDragStartX.current = e.clientX;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (backDragStartX.current === null) return;
                    const dx = Math.max(0, e.clientX - backDragStartX.current);
                    setBackSwipeProgress(Math.min(1, dx / 90));
                  }}
                  onPointerUp={() => {
                    if (backSwipeProgress > 0.65) {
                      goHome();
                    }
                    backDragStartX.current = null;
                    setBackSwipeProgress(0);
                  }}
                  onPointerCancel={() => {
                    backDragStartX.current = null;
                    setBackSwipeProgress(0);
                  }}
                  className="absolute left-0 top-10 bottom-12 w-5 z-30 touch-none cursor-ew-resize"
                  title="Swipe inward from left edge to return"
                />

                {backSwipeProgress > 0.05 && (
                  <div
                    className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 z-40 h-11 rounded-xl flex items-center justify-center shadow-lg"
                    style={{
                      width: `${34 + backSwipeProgress * 16}px`,
                      backgroundColor:
                        backSwipeProgress > 0.65 ? tokens.primary : tokens.surfaceContainerHigh,
                      color: backSwipeProgress > 0.65 ? tokens.onPrimary : tokens.onSurface,
                      transform: `translateX(${backSwipeProgress * 12}px)`,
                    }}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </div>
                )}

                {/* App Viewport (Single or Draggable Split-Screen!) */}
                <div ref={appViewportRef} className="flex-1 flex flex-col overflow-hidden">
                  {splitApp ? (
                    <>
                      <div
                        className="overflow-hidden border-b"
                        style={{
                          height: `${splitRatio}%`,
                          borderColor: tokens.outline,
                        }}
                      >
                        {renderAppContent(activeApp)}
                      </div>

                      {/* Draggable Split Divider Handle */}
                      <div
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                        }}
                        onPointerMove={(e) => {
                          if (e.buttons !== 1 || !appViewportRef.current) return;
                          const rect = appViewportRef.current.getBoundingClientRect();
                          const pct = ((e.clientY - rect.top) / rect.height) * 100;
                          setSplitRatio(Math.max(28, Math.min(72, Math.round(pct))));
                        }}
                        className="h-5 shrink-0 flex items-center justify-between px-4 cursor-ns-resize touch-none"
                        style={{
                          backgroundColor: tokens.surfaceContainerHigh,
                          color: tokens.onSurfaceVariant,
                        }}
                      >
                        <span className="text-[10px] font-mono uppercase">
                          {activeApp} / {splitApp}
                        </span>
                        <div className="w-10 h-1 rounded-full bg-current opacity-40" />
                        <button
                          type="button"
                          onClick={() => setSplitApp(null)}
                          className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"
                          aria-label="Exit split view"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>

                      <div
                        className="overflow-hidden"
                        style={{ height: `calc(${100 - splitRatio}% - 20px)` }}
                      >
                        {renderAppContent(splitApp)}
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 overflow-hidden">{renderAppContent(activeApp)}</div>
                  )}
                </div>

                {/* Architectural Bottom Navigation Dock inside Apps */}
                <div
                  className="relative z-30 flex items-center justify-between px-5 py-2 border-t"
                  style={{
                    backgroundColor:
                      activeApp === 'camera' && !splitApp ? '#0a0a0a' : tokens.surfaceContainer,
                    borderColor:
                      activeApp === 'camera' && !splitApp
                        ? 'rgba(255,255,255,0.1)'
                        : tokens.outline,
                    color: activeApp === 'camera' && !splitApp ? '#FFFFFF' : tokens.onSurface,
                  }}
                >
                  <button
                    type="button"
                    onClick={goHome}
                    className="text-xs font-semibold opacity-75 hover:opacity-100 transition-opacity flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Home
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (splitApp) {
                        setSplitApp(null);
                      } else {
                        const partner: AppId =
                          activeApp === 'calculator' ? 'notes' : 'calculator';
                        setSplitApp(partner);
                      }
                    }}
                    className="px-3 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                    style={{
                      backgroundColor: splitApp ? tokens.primary : tokens.surfaceContainerHigh,
                      color: splitApp ? tokens.onPrimary : tokens.onSurface,
                    }}
                  >
                    <Columns2 className="w-3 h-3" />
                    {splitApp ? 'Single' : 'Split'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSwitcherOpen(true)}
                    className="text-xs font-semibold opacity-75 hover:opacity-100 transition-opacity flex items-center gap-1"
                    aria-label="Open workspace switcher"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Deck
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Architectural Action Bar on Launcher */}
        {!activeApp && !isLocked && (
          <div className="relative z-10 flex items-center justify-between px-6 pb-2.5 pt-0.5">
            <button
              type="button"
              onClick={() => setPulseOpen(true)}
              className="text-[11px] font-semibold text-white/75 hover:text-white transition-colors"
            >
              Pulse
            </button>
            <button
              type="button"
              onClick={() => setSwitcherOpen(true)}
              className="px-4 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold text-white transition-colors"
            >
              Workspace
            </button>
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              className="text-[11px] font-semibold text-white/75 hover:text-white transition-colors"
            >
              Lock
            </button>
          </div>
        )}

        {/* Spatial Workspace App Switcher */}
        <AnimatePresence>
          {switcherOpen && (
            <AppSwitcher
              recentApps={recentApps}
              allApps={SYSTEM_APPS}
              isDark={isDark}
              palette={palette}
              onSelectApp={openApp}
              onLaunchSplitScreen={openSplitScreen}
              onCloseApp={(id) => setRecentApps((prev) => prev.filter((a) => a !== id))}
              onClearAll={() => setRecentApps([])}
              onDismissSwitcher={() => setSwitcherOpen(false)}
              springConfig={springConfig}
            />
          )}
        </AnimatePresence>

        {/* Unified Pulse Drawer (Controls + Alerts Together) */}
        <AnimatePresence>
          {pulseOpen && (
            <ControlCenter
              isDark={isDark}
              palette={palette}
              quickSettings={quickSettings}
              brightness={brightness}
              volume={volume}
              isPlaying={isPlaying}
              currentTrack={currentTrack}
              notifications={notifications}
              onDismissNotif={(id) => setNotifications((p) => p.filter((n) => n.id !== id))}
              onClearNotifs={() => setNotifications([])}
              onOpenApp={openApp}
              onToggleSetting={handleToggleQuickSetting}
              onToggleDark={onToggleDark}
              onChangeBrightness={setBrightness}
              onChangeVolume={setVolume}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onNextTrack={() => {
                setCurrentTrackIdx((i) => (i + 1) % MUSIC_TRACKS.length);
                setMusicProgress(0);
              }}
              onLockPhone={() => {
                setPulseOpen(false);
                setIsLocked(true);
              }}
              onOpenSettings={() => openApp('settings')}
              onClose={() => setPulseOpen(false)}
              springConfig={springConfig}
            />
          )}
        </AnimatePresence>

        {/* Asymmetric Editorial Lock Screen */}
        <AnimatePresence>
          {isLocked && (
            <LockScreen
              timeHours={hours}
              timeMinutes={minutes}
              dateStr={dateStr}
              notifications={notifications}
              flashlightOn={quickSettings.flashlight}
              onToggleFlashlight={() => handleToggleQuickSetting('flashlight')}
              onOpenCameraFromLock={() => openApp('camera')}
              onUnlock={() => setIsLocked(false)}
              isPlaying={isPlaying}
              currentTrack={currentTrack}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              springConfig={springConfig}
            />
          )}
        </AnimatePresence>

        {/* Brightness Dimmer */}
        <div
          className="pointer-events-none absolute inset-0 z-[70] bg-black transition-opacity duration-150"
          style={{ opacity: brightnessOverlayOpacity }}
        />
      </div>
    </div>
  );
};
