import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  ChevronRight,
  CloudSun,
  Columns2,
  ExternalLink,
  FolderOpen,
  Music2,
  Pause,
  Play,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import {
  AppDefinition,
  AppId,
  LauncherStyleId,
  MaterialPalette,
  MusicTrack,
  NoteItem,
} from '../../types/os';
import {
  getRealInstalledApps,
  isRunningInsideNativeLauncher,
  launchRealAndroidApp,
} from '../../utils/androidLauncherBridge';
import { AppIcon } from './AppIcon';

interface KineticLauncherProps {
  apps: AppDefinition[];
  isDark: boolean;
  palette: MaterialPalette;
  launcherStyle: LauncherStyleId;
  useMaterialIcons: boolean;
  dateStr: string;
  timeStr: string;
  now: Date;
  isPlaying: boolean;
  currentTrack: MusicTrack;
  timerRunning: boolean;
  timerSeconds: number;
  notes: NoteItem[];
  onOpenApp: (appId: AppId) => void;
  onOpenSplitScreen: (top: AppId, bottom: AppId) => void;
  onTogglePlay: () => void;
  onAddQuickNote: (text: string) => void;
  springConfig: { stiffness: number; damping: number; mass: number };
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function tryInlineMath(expr: string): string | null {
  const cleaned = expr.trim();
  if (!/^[0-9+\-*/(). ]+$/.test(cleaned) || !/[+\-*/]/.test(cleaned)) return null;
  try {
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const res = fn();
    if (typeof res === 'number' && Number.isFinite(res)) {
      return String(Math.round(res * 1e6) / 1e6);
    }
    return null;
  } catch {
    return null;
  }
}

export const KineticLauncher: React.FC<KineticLauncherProps> = ({
  apps,
  isDark,
  palette,
  launcherStyle,
  useMaterialIcons,
  dateStr,
  timeStr,
  now,
  isPlaying,
  currentTrack,
  timerRunning,
  timerSeconds,
  notes,
  onOpenApp,
  onOpenSplitScreen,
  onTogglePlay,
  onAddQuickNote,
  springConfig,
}) => {
  const tokens = isDark ? palette.dark : palette.light;
  // 0 = Ambient Feed, 1 = Horizon Bento Home, 2 = Index Library
  const [pageIndex, setPageIndex] = useState<number>(1);
  const [folderOpen, setFolderOpen] = useState(false);
  const [commandInput, setCommandInput] = useState('');

  const dockedApps = useMemo(() => apps.filter((a) => a.docked), [apps]);
  const homeApps = useMemo(() => apps.filter((a) => !a.docked), [apps]);
  const folderApps = useMemo(
    () => apps.filter((a) => ['notes', 'clock', 'calculator', 'weather'].includes(a.id)),
    [apps]
  );

  const nativeLauncher = useMemo(() => isRunningInsideNativeLauncher(), []);
  const nativeApps = useMemo(
    () => getRealInstalledApps().sort((a, b) => a.label.localeCompare(b.label)),
    []
  );

  // Thumb-Zone Universal Command Bar Intelligence
  const inlineMathResult = useMemo(() => tryInlineMath(commandInput), [commandInput]);
  const commandMatches = useMemo(() => {
    const q = commandInput.trim().toLowerCase();
    if (!q || inlineMathResult) return [];
    return apps.filter(
      (a) => a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    );
  }, [apps, commandInput, inlineMathResult]);

  const nativeMatches = useMemo(() => {
    const q = commandInput.trim().toLowerCase();
    if (!q || inlineMathResult || !nativeLauncher) return [];
    return nativeApps.filter((a) => a.label.toLowerCase().includes(q)).slice(0, 6);
  }, [commandInput, inlineMathResult, nativeApps, nativeLauncher]);

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = commandInput.trim();
    if (!raw) return;

    if (raw.toLowerCase().startsWith('note:')) {
      const content = raw.slice(5).trim();
      if (content) {
        onAddQuickNote(content);
        setCommandInput('');
      }
      return;
    }

    if (commandMatches.length > 0) {
      onOpenApp(commandMatches[0].id);
      setCommandInput('');
      return;
    }

    if (nativeMatches.length > 0) {
      launchRealAndroidApp(nativeMatches[0].packageName);
      setCommandInput('');
    }
  };

  const categories = ['Communication', 'Productivity', 'Creativity', 'Utilities'] as const;

  return (
    <div className="relative flex-1 flex flex-col justify-between px-4 pt-2 pb-2 overflow-hidden select-none">
      {/* Horizontal Spatial Pages */}
      <div className="relative flex-1 overflow-hidden">
        <motion.div
          animate={{ x: `-${pageIndex * 100}%` }}
          transition={{
            type: 'spring',
            stiffness: springConfig.stiffness,
            damping: springConfig.damping,
            mass: springConfig.mass,
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.14}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60 && pageIndex < 2) {
              setPageIndex((p) => p + 1);
            } else if (info.offset.x > 60 && pageIndex > 0) {
              setPageIndex((p) => p - 1);
            }
          }}
          className="flex h-full w-full"
        >
          {/* PAGE 0: AMBIENT STREAM & SPLIT WORKFLOW PRESETS */}
          <div className="w-full shrink-0 h-full overflow-y-auto no-scrollbar pr-0.5 flex flex-col gap-3 pb-2">
            <div className="px-1 pt-1 text-white">
              <p className="text-[11px] font-mono text-teal-300">AMBIENT STREAM</p>
              <h2 className="text-xl font-display font-bold tracking-tight">
                Quick Workflows &amp; Multitasking
              </h2>
            </div>

            {/* 1-Tap Split Screen Presets */}
            <div className="rounded-2xl p-3.5 bg-neutral-950/55 backdrop-blur-2xl border border-white/15 text-white flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <Columns2 className="w-3.5 h-3.5 text-teal-300" />
                  Launch Split-Screen Pair
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSplitScreen('notes', 'calculator')}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-left transition-colors"
                >
                  <p className="text-xs font-semibold">Notes + Calc</p>
                  <p className="text-[10px] text-white/65">Budget &amp; specs</p>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSplitScreen('messages', 'weather')}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-left transition-colors"
                >
                  <p className="text-xs font-semibold">Chat + Weather</p>
                  <p className="text-[10px] text-white/65">Plan meetup</p>
                </button>
              </div>
            </div>

            {/* Weather & Audio Cards */}
            <button
              type="button"
              onClick={() => onOpenApp('weather')}
              className="w-full rounded-2xl p-4 text-left bg-neutral-950/55 backdrop-blur-2xl border border-white/15 text-white flex items-center justify-between"
            >
              <div>
                <p className="text-xs text-white/70">San Francisco</p>
                <p className="font-mono text-3xl font-bold mt-0.5">21°C</p>
                <p className="text-[11px] text-teal-300 mt-0.5">Clear · H:23° L:13°</p>
              </div>
              <CloudSun className="w-9 h-9 text-amber-300" />
            </button>

            <div className="rounded-2xl p-4 bg-neutral-950/55 backdrop-blur-2xl border border-white/15 text-white flex items-center justify-between">
              <button
                type="button"
                onClick={() => onOpenApp('clock')}
                className="text-left"
              >
                <p className="text-[11px] text-white/65">Focus Sprint</p>
                <p className="font-mono text-2xl font-bold">{formatTimer(timerSeconds)}</p>
              </button>
              <button
                type="button"
                onClick={() => onOpenApp('clock')}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold"
              >
                {timerRunning ? 'Active' : 'Open Timer'}
              </button>
            </div>
          </div>

          {/* PAGE 1: HORIZON SPATIAL BENTO HOME */}
          <div className="w-full shrink-0 h-full flex flex-col justify-between px-0.5">
            {launcherStyle === 'flow' && (
              <>
                {/* Architectural Context Banner */}
                <div className="flex items-end justify-between px-1 pt-1 text-white">
                  <div>
                    <p className="text-[11px] font-mono text-teal-300">{dateStr}</p>
                    <h2 className="text-[22px] font-display font-bold tracking-tight leading-tight">
                      Horizon Space
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSplitScreen('notes', 'calculator')}
                    className="px-3 py-1.5 rounded-xl bg-neutral-950/45 hover:bg-neutral-950/65 backdrop-blur-xl border border-white/15 text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                    title="Open two apps simultaneously"
                  >
                    <Columns2 className="w-3.5 h-3.5 text-teal-300" />
                    Split Mode
                  </button>
                </div>

                {/* Asymmetric Bento Deck: Live Audio + Vault Folder */}
                <div className="grid grid-cols-12 gap-2.5 my-auto py-1">
                  {/* Left 7 Cols: Live Audio + Pinned Note Stacked Bento */}
                  <div className="col-span-7 flex flex-col gap-2.5">
                    <div className="rounded-2xl p-3 bg-neutral-950/55 backdrop-blur-2xl border border-white/15 text-white flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenApp('music')}
                        className="min-w-0 text-left flex-1"
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-teal-300">
                          <Music2 className="w-3 h-3" />
                          <span>AUDIO</span>
                        </div>
                        <p className="text-xs font-bold truncate mt-0.5">{currentTrack.title}</p>
                        <p className="text-[10px] text-white/65 truncate">{currentTrack.artist}</p>
                      </button>
                      <button
                        type="button"
                        onClick={onTogglePlay}
                        className="w-9 h-9 rounded-xl bg-white text-neutral-950 flex items-center justify-center shrink-0 transition-transform active:scale-90"
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenApp('notes')}
                      className="rounded-2xl p-3 bg-neutral-950/55 backdrop-blur-2xl border border-white/15 text-white text-left flex items-center justify-between gap-2 transition-transform active:scale-[0.98]"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-mono text-amber-300">PINNED NOTE</p>
                        <p className="text-xs font-semibold truncate mt-0.5">
                          {notes[0]?.title ?? 'Create first note'}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-white/60 shrink-0" />
                    </button>
                  </div>

                  {/* Right 5 Cols: Vault Super-Folder */}
                  <div className="col-span-5 rounded-2xl p-2.5 bg-neutral-950/50 backdrop-blur-2xl border border-white/15 flex flex-col justify-between">
                    <button
                      type="button"
                      onClick={() => setFolderOpen(true)}
                      className="flex items-center justify-between text-white px-1 pb-1"
                    >
                      <span className="text-[10px] font-mono text-white/80">VAULT</span>
                      <FolderOpen className="w-3 h-3 text-white/65" />
                    </button>
                    <div className="grid grid-cols-2 gap-1.5 place-items-center">
                      {folderApps.map((app) => (
                        <AppIcon
                          key={app.id}
                          app={app}
                          isDark={isDark}
                          size="sm"
                          now={now}
                          useMaterialTint={useMaterialIcons}
                          monochromeBg={tokens.primaryContainer}
                          monochromeTint={tokens.onPrimaryContainer}
                          onClick={() => onOpenApp(app.id)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Main App Tiles */}
                <div className="grid grid-cols-4 gap-y-3.5 gap-x-2 py-1">
                  {homeApps.map((app) => (
                    <AppIcon
                      key={app.id}
                      app={app}
                      isDark={isDark}
                      size="md"
                      showLabel
                      now={now}
                      useMaterialTint={useMaterialIcons}
                      monochromeBg={tokens.primaryContainer}
                      monochromeTint={tokens.onPrimaryContainer}
                      onClick={() => onOpenApp(app.id)}
                    />
                  ))}
                </div>
              </>
            )}

            {launcherStyle === 'grid' && (
              <div className="flex flex-col justify-center h-full">
                <div className="grid grid-cols-4 gap-y-5 gap-x-2">
                  {homeApps.map((app) => (
                    <AppIcon
                      key={app.id}
                      app={app}
                      isDark={isDark}
                      size="md"
                      showLabel
                      now={now}
                      useMaterialTint={useMaterialIcons}
                      monochromeBg={tokens.primaryContainer}
                      monochromeTint={tokens.onPrimaryContainer}
                      onClick={() => onOpenApp(app.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {launcherStyle === 'focus' && (
              <div className="flex flex-col justify-between h-full py-1">
                <div className="text-white px-1">
                  <p className="font-mono text-3xl font-bold">{timeStr}</p>
                  <p className="text-xs text-white/75">{dateStr}</p>
                </div>

                <div className="rounded-2xl p-2 bg-neutral-950/60 backdrop-blur-2xl border border-white/15 text-white flex flex-col gap-0.5 my-auto">
                  {homeApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => onOpenApp(app.id)}
                      className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10 transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <AppIcon app={app} isDark={isDark} size="xs" now={now} />
                        <span className="text-sm font-semibold">{app.name}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/50" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* PAGE 2: INDEX DIRECTORY */}
          <div className="w-full shrink-0 h-full flex flex-col gap-3 pl-0.5 overflow-hidden">
            <div className="px-1 pt-1 text-white flex items-center justify-between">
              <h2 className="text-lg font-display font-bold">App Index</h2>
              <span className="text-[11px] font-mono text-white/65">
                {apps.length + nativeApps.length} installed
              </span>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar pb-2 flex flex-col gap-2.5">
              {nativeLauncher && nativeApps.length > 0 && (
                <div className="rounded-2xl p-3 bg-neutral-950/60 backdrop-blur-2xl border border-teal-400/30 text-white">
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-[10px] font-mono text-teal-300 uppercase">
                      Installed on Mobile
                    </p>
                    <span className="text-[10px] font-mono text-white/60">
                      {nativeApps.length} apps
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {nativeApps.map((nativeApp) => (
                      <button
                        key={nativeApp.packageName}
                        type="button"
                        onClick={() => launchRealAndroidApp(nativeApp.packageName)}
                        className="rounded-xl p-2 bg-white/8 hover:bg-white/15 border border-white/10 text-left flex flex-col gap-1 transition-transform active:scale-95"
                      >
                        <div className="w-8 h-8 rounded-lg bg-teal-400/20 text-teal-300 flex items-center justify-center font-display font-bold text-xs">
                          {nativeApp.label.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-[11px] font-semibold truncate w-full">
                          {nativeApp.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 content-start">
                {categories.map((cat) => {
                  const catApps = apps.filter((a) => a.category === cat);
                  return (
                    <div
                      key={cat}
                      className="rounded-2xl p-3 bg-neutral-950/55 backdrop-blur-2xl border border-white/15 text-white"
                    >
                      <p className="text-[10px] font-mono text-teal-300 mb-2.5 uppercase">
                        {cat}
                      </p>
                      <div className="grid grid-cols-2 gap-2 place-items-center">
                        {catApps.map((app) => (
                          <AppIcon
                            key={app.id}
                            app={app}
                            isDark={isDark}
                            size="sm"
                            now={now}
                            useMaterialTint={useMaterialIcons}
                            monochromeBg={tokens.primaryContainer}
                            monochromeTint={tokens.onPrimaryContainer}
                            onClick={() => onOpenApp(app.id)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {!nativeLauncher && (
                <button
                  type="button"
                  onClick={() => onOpenApp('settings')}
                  className="rounded-2xl p-3 bg-neutral-950/55 hover:bg-neutral-950/70 backdrop-blur-2xl border border-white/15 text-white text-left flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                      Launch Real Mobile Apps via APK Kit
                    </p>
                    <p className="text-[10px] text-white/65 mt-0.5">
                      Set AetherOS as Android Default Home in Settings to open installed phone apps.
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-white/60 shrink-0" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Thumb-Zone Universal Command Bar (Better ergonomics than top Spotlight!) */}
      <div className="relative z-20 pt-1.5 pb-2">
        {/* Live Inline Command Suggestions / Math Popover */}
        {(inlineMathResult || commandMatches.length > 0 || nativeMatches.length > 0) && (
          <div className="mb-2 rounded-2xl p-2.5 bg-neutral-950/85 backdrop-blur-2xl border border-white/20 text-white shadow-xl">
            {inlineMathResult && (
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-xs text-white/70">Instant Result</span>
                <span className="font-mono text-lg font-bold text-teal-300">
                  = {inlineMathResult}
                </span>
              </div>
            )}
            {(commandMatches.length > 0 || nativeMatches.length > 0) && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {commandMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onOpenApp(m.id);
                      setCommandInput('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold flex items-center gap-2 shrink-0"
                  >
                    <AppIcon app={m} isDark={isDark} size="xs" now={now} />
                    <span>{m.name}</span>
                  </button>
                ))}
                {nativeMatches.map((nm) => (
                  <button
                    key={nm.packageName}
                    type="button"
                    onClick={() => {
                      launchRealAndroidApp(nm.packageName);
                      setCommandInput('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/30 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                  >
                    <ExternalLink className="w-3 h-3 text-teal-300" />
                    <span>{nm.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={handleCommandSubmit}
          className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-neutral-950/60 backdrop-blur-2xl border border-white/18 text-white"
        >
          <Search className="w-3.5 h-3.5 text-teal-300 shrink-0" />
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="Command: app, 24*18, or note: ..."
            className="flex-1 bg-transparent text-xs placeholder:text-white/55 focus:outline-none min-w-0"
          />
          {commandInput ? (
            <button
              type="button"
              onClick={() => setCommandInput('')}
              className="p-0.5 rounded-md hover:bg-white/15"
              aria-label="Clear command"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1 shrink-0">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPageIndex(idx)}
                  aria-label={`Page ${idx + 1}`}
                  className={`h-1.5 rounded-sm transition-all ${
                    pageIndex === idx ? 'w-3.5 bg-teal-300' : 'w-1.5 bg-white/40'
                  }`}
                />
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Prism Dock */}
      <div className="rounded-[24px] px-4 py-2.5 bg-neutral-950/60 backdrop-blur-2xl border border-white/18 flex items-center justify-around shadow-xl">
        {dockedApps.map((app) => (
          <AppIcon
            key={app.id}
            app={app}
            isDark={isDark}
            size="md"
            now={now}
            useMaterialTint={useMaterialIcons}
            monochromeBg={tokens.primaryContainer}
            monochromeTint={tokens.onPrimaryContainer}
            onClick={() => onOpenApp(app.id)}
          />
        ))}
      </div>

      {/* Vault Super Folder Overlay */}
      <AnimatePresence>
        {folderOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFolderOpen(false)}
            className="absolute inset-0 z-30 bg-black/50 backdrop-blur-xl flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.84, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.84, opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: springConfig.stiffness,
                damping: springConfig.damping,
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-[28px] p-5 bg-neutral-900/90 backdrop-blur-2xl border border-white/18 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-display font-bold">Vault Tools</h3>
                <button
                  type="button"
                  onClick={() => setFolderOpen(false)}
                  className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20"
                  aria-label="Close vault"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4 place-items-center">
                {folderApps.map((app) => (
                  <AppIcon
                    key={app.id}
                    app={app}
                    isDark={isDark}
                    size="md"
                    showLabel
                    now={now}
                    labelColorClass="text-white"
                    useMaterialTint={useMaterialIcons}
                    monochromeBg={tokens.primaryContainer}
                    monochromeTint={tokens.onPrimaryContainer}
                    onClick={() => {
                      setFolderOpen(false);
                      onOpenApp(app.id);
                    }}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
