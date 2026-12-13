import React, { useEffect, useRef, useState } from 'react';
import {
  BellRing,
  Expand,
  Layers,
  Lock,
  Minimize2,
  Moon,
  Music2,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Timer,
} from 'lucide-react';
import { LAUNCHER_STYLES, MATERIAL_PALETTES, SPRING_PROFILES } from './data/osDefaults';
import {
  AppId,
  LauncherStyleId,
  MaterialSeedId,
  SpringProfileId,
} from './types/os';
import { AetherPhoneOS } from './components/os/AetherPhoneOS';
import { PWAInstallButton } from './components/os/PWAInstallButton';
import { OfflineIndicator } from './components/os/OfflineIndicator';

const PREFS_STORAGE_KEY = 'aether_os_prefs_v1';

interface SavedPrefs {
  isDark: boolean;
  seedId: MaterialSeedId;
  springId: SpringProfileId;
  launcherStyle: LauncherStyleId;
  useMaterialIcons: boolean;
}

export default function App() {
  const [prefs, setPrefs] = useState<SavedPrefs>(() => {
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as SavedPrefs;
    } catch {
      // ignore storage errors
    }
    return {
      isDark: false,
      seedId: 'sage',
      springId: 'fluid',
      launcherStyle: 'flow',
      useMaterialIcons: false,
    };
  });

  const [fullscreenDesktop, setFullscreenDesktop] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  useEffect(() => {
    if (prefs.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [prefs.isDark]);

  const osTriggerRef = useRef<{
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
  } | null>(null);

  const activePalette = MATERIAL_PALETTES[prefs.seedId];
  const isFullscreenOS = isMobileViewport || fullscreenDesktop;

  if (isFullscreenOS) {
    return (
      <div className="relative w-full h-[100dvh] bg-neutral-950 flex items-center justify-center overflow-hidden">
        <AetherPhoneOS
          isDark={prefs.isDark}
          onToggleDark={() => setPrefs((p) => ({ ...p, isDark: !p.isDark }))}
          seedId={prefs.seedId}
          onSelectSeed={(seedId) => setPrefs((p) => ({ ...p, seedId }))}
          springId={prefs.springId}
          onSelectSpring={(springId) => setPrefs((p) => ({ ...p, springId }))}
          launcherStyle={prefs.launcherStyle}
          onSelectLauncherStyle={(launcherStyle) => setPrefs((p) => ({ ...p, launcherStyle }))}
          useMaterialIcons={prefs.useMaterialIcons}
          onToggleMaterialIcons={() =>
            setPrefs((p) => ({ ...p, useMaterialIcons: !p.useMaterialIcons }))
          }
          isFullscreenMobile={isMobileViewport}
          externalTriggerRef={osTriggerRef}
        />

        {!isMobileViewport && (
          <button
            type="button"
            onClick={() => setFullscreenDesktop(false)}
            className="fixed top-5 right-5 z-50 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/15 text-white text-xs font-medium flex items-center gap-2 transition-colors"
          >
            <Minimize2 className="w-4 h-4" />
            Exit Fullscreen
          </button>
        )}
        <OfflineIndicator />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors duration-200 flex flex-col">
      {/* Top Bar Contract: 3 Zones (Wordmark — Nav Links — Primary Action) */}
      <header className="w-full border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-neutral-900 dark:text-white whitespace-nowrap shrink-0"
          >
            AetherOS
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600 dark:text-neutral-400">
            <button
              type="button"
              onClick={() => osTriggerRef.current?.goHome()}
              className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Horizon Space
            </button>
            <button
              type="button"
              onClick={() => osTriggerRef.current?.openControlCenter()}
              className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Unified Pulse
            </button>
            <button
              type="button"
              onClick={() => osTriggerRef.current?.openSwitcher()}
              className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Spatial Deck
            </button>
            <button
              type="button"
              onClick={() => osTriggerRef.current?.openApp('settings')}
              className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Preferences
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setFullscreenDesktop(true)}
              className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Expand className="w-3.5 h-3.5" />
              Mobile Fullscreen
            </button>
          </div>
        </div>
      </header>

      {/* Main 1440px Dual-Column Interactive OS Studio */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Dominant Focal Anchor: Live Interactive Hybrid Smartphone */}
        <section className="lg:col-span-6 flex items-center justify-center">
          <AetherPhoneOS
            isDark={prefs.isDark}
            onToggleDark={() => setPrefs((p) => ({ ...p, isDark: !p.isDark }))}
            seedId={prefs.seedId}
            onSelectSeed={(seedId) => setPrefs((p) => ({ ...p, seedId }))}
            springId={prefs.springId}
            onSelectSpring={(springId) => setPrefs((p) => ({ ...p, springId }))}
            launcherStyle={prefs.launcherStyle}
            onSelectLauncherStyle={(launcherStyle) => setPrefs((p) => ({ ...p, launcherStyle }))}
            useMaterialIcons={prefs.useMaterialIcons}
            onToggleMaterialIcons={() =>
              setPrefs((p) => ({ ...p, useMaterialIcons: !p.useMaterialIcons }))
            }
            isFullscreenMobile={false}
            externalTriggerRef={osTriggerRef}
          />
        </section>

        {/* Right Architectural Companion: Live System Customizer & Gesture Guide */}
        <section className="lg:col-span-6 flex flex-col gap-7">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Spatial Split-Screen · Thumb Command Bar · Unified Pulse
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2 text-balance">
              An original mobile OS engineered beyond rigid icon grids.
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-3 leading-relaxed">
              Built with dual-tone geometric glyphs, a bottom thumb-zone command bar for instant
              math, quick notes, and app jumping, a unified top Pulse sheet combining controls and
              alerts in one view, and true draggable split-screen multitasking across any two apps.
            </p>
          </div>

          {/* Material You Palette & Theme Switch */}
          <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Wallpaper &amp; Material Palette</h2>
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, isDark: !p.isDark }))}
                className="px-3.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-medium flex items-center gap-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                {prefs.isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                {prefs.isDark ? 'Dark Theme' : 'Light Theme'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(Object.keys(MATERIAL_PALETTES) as MaterialSeedId[]).map((id) => {
                const pal = MATERIAL_PALETTES[id];
                const active = prefs.seedId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, seedId: id }))}
                    className={`group rounded-2xl overflow-hidden border text-left transition-all ${
                      active
                        ? 'border-neutral-900 dark:border-white ring-2 ring-neutral-900/15 dark:ring-white/20'
                        : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                    }`}
                  >
                    <div className="h-14 w-full relative">
                      <img
                        src={pal.wallpaperUrl}
                        alt={pal.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2.5 py-2 bg-white dark:bg-neutral-900">
                      <p className="text-xs font-semibold truncate">{pal.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Launcher & Spring Physics Controls */}
          <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  Launcher Layout
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPrefs((p) => ({ ...p, useMaterialIcons: !p.useMaterialIcons }))
                  }
                  className="text-[11px] font-medium underline underline-offset-4 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                >
                  {prefs.useMaterialIcons ? 'Themed Icons On' : 'Standard Icons'}
                </button>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                {(Object.keys(LAUNCHER_STYLES) as LauncherStyleId[]).map((id) => {
                  const active = prefs.launcherStyle === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, launcherStyle: id }))}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      {LAUNCHER_STYLES[id].label.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Spring Physics Curve
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                {(Object.keys(SPRING_PROFILES) as SpringProfileId[]).map((id) => {
                  const active = prefs.springId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, springId: id }))}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      {SPRING_PROFILES[id].label.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live System Event Triggers */}
          <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 flex flex-col gap-3">
            <h2 className="text-sm font-semibold">Live System Triggers</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => osTriggerRef.current?.triggerSampleNotification()}
                className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium flex items-center gap-2 transition-colors"
              >
                <BellRing className="w-3.5 h-3.5" />
                Send Notification
              </button>
              <button
                type="button"
                onClick={() => osTriggerRef.current?.toggleMusic()}
                className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium flex items-center gap-2 transition-colors"
              >
                <Music2 className="w-3.5 h-3.5" />
                Toggle Flow Audio
              </button>
              <button
                type="button"
                onClick={() => osTriggerRef.current?.startFocusTimer()}
                className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium flex items-center gap-2 transition-colors"
              >
                <Timer className="w-3.5 h-3.5" />
                Toggle Focus Timer
              </button>
              <button
                type="button"
                onClick={() => osTriggerRef.current?.openSwitcher()}
                className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium flex items-center gap-2 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                Open Recents
              </button>
              <button
                type="button"
                onClick={() => osTriggerRef.current?.lock()}
                className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium flex items-center gap-2 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                Lock Screen
              </button>
              <PWAInstallButton />
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Active palette: {activePalette.name} · Spring: {SPRING_PROFILES[prefs.springId].label}
            </p>
          </div>
        </section>
      </main>
      <OfflineIndicator />
    </div>
  );
}
