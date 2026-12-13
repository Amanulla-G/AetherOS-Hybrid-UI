import React from 'react';
import { Check, Moon, Palette, Sliders, Smartphone, Sun, Zap } from 'lucide-react';
import { LAUNCHER_STYLES, MATERIAL_PALETTES, SPRING_PROFILES } from '../../data/osDefaults';
import {
  LauncherStyleId,
  MaterialPalette,
  MaterialSeedId,
  SpringProfileId,
} from '../../types/os';
import { PWAInstallButton } from '../os/PWAInstallButton';

interface SettingsAppProps {
  isDark: boolean;
  palette: MaterialPalette;
  seedId: MaterialSeedId;
  springId: SpringProfileId;
  launcherStyle: LauncherStyleId;
  useMaterialIcons: boolean;
  onSelectSeed: (id: MaterialSeedId) => void;
  onToggleDark: () => void;
  onSelectSpring: (id: SpringProfileId) => void;
  onSelectLauncherStyle: (id: LauncherStyleId) => void;
  onToggleMaterialIcons: () => void;
}

export const SettingsApp: React.FC<SettingsAppProps> = ({
  isDark,
  palette,
  seedId,
  springId,
  launcherStyle,
  useMaterialIcons,
  onSelectSeed,
  onToggleDark,
  onSelectSpring,
  onSelectLauncherStyle,
  onToggleMaterialIcons,
}) => {
  const tokens = isDark ? palette.dark : palette.light;

  return (
    <div
      className="h-full overflow-y-auto no-scrollbar px-4 pt-2 pb-8 flex flex-col gap-5"
      style={{ color: tokens.onSurface }}
    >
      <div>
        <p className="text-[11px] font-mono uppercase" style={{ color: tokens.primary }}>
          System Core
        </p>
        <h1 className="text-2xl font-display font-bold tracking-tight">
          OS Preferences
        </h1>
      </div>

      {/* Installable Mobile Package Trigger */}
      <PWAInstallButton variant="panel" />

      {/* Theme & Icon Mode Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onToggleDark}
          className="rounded-2xl p-3.5 border text-left flex flex-col justify-between gap-3 transition-transform active:scale-[0.97]"
          style={{
            backgroundColor: isDark ? tokens.primaryContainer : tokens.surfaceContainer,
            color: isDark ? tokens.onPrimaryContainer : tokens.onSurface,
            borderColor: tokens.outline,
          }}
        >
          {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          <div>
            <p className="text-xs font-bold">{isDark ? 'Dark Canvas' : 'Light Canvas'}</p>
            <p className="text-[11px] opacity-75">Tap to switch</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleMaterialIcons}
          className="rounded-2xl p-3.5 border text-left flex flex-col justify-between gap-3 transition-transform active:scale-[0.97]"
          style={{
            backgroundColor: useMaterialIcons
              ? tokens.primaryContainer
              : tokens.surfaceContainer,
            color: useMaterialIcons ? tokens.onPrimaryContainer : tokens.onSurface,
            borderColor: tokens.outline,
          }}
        >
          <Sliders className="w-5 h-5" />
          <div>
            <p className="text-xs font-bold">
              {useMaterialIcons ? 'Mono Glyphs' : 'Dual-Tone'}
            </p>
            <p className="text-[11px] opacity-75">Icon tinting</p>
          </div>
        </button>
      </div>

      {/* Atmosphere & Color Seed */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: tokens.primary }}>
          <Palette className="w-3.5 h-3.5" />
          <span>Environment &amp; Palette</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {(Object.keys(MATERIAL_PALETTES) as MaterialSeedId[]).map((id) => {
            const item = MATERIAL_PALETTES[id];
            const active = id === seedId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSeed(id)}
                className="relative rounded-2xl overflow-hidden border text-left transition-transform active:scale-[0.97]"
                style={{
                  borderColor: active ? tokens.primary : tokens.outline,
                  borderWidth: active ? '2px' : '1px',
                }}
              >
                <div className="h-20 w-full relative">
                  <img
                    src={item.wallpaperUrl}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  {active && (
                    <div
                      className="absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-white">
                    {item.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Launcher Architecture */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: tokens.primary }}>
          <Smartphone className="w-3.5 h-3.5" />
          <span>Horizon Launcher Mode</span>
        </div>
        <div className="flex flex-col gap-2">
          {(Object.keys(LAUNCHER_STYLES) as LauncherStyleId[]).map((id) => {
            const item = LAUNCHER_STYLES[id];
            const active = id === launcherStyle;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectLauncherStyle(id)}
                className="flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: active ? tokens.primaryContainer : tokens.surfaceContainer,
                  color: active ? tokens.onPrimaryContainer : tokens.onSurface,
                  borderColor: active ? tokens.primary : tokens.outline,
                }}
              >
                <div>
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p className="text-[11px] opacity-80">{item.description}</p>
                </div>
                {active && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Motion Physics */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: tokens.primary }}>
          <Zap className="w-3.5 h-3.5" />
          <span>Motion Physics</span>
        </div>
        <div className="flex flex-col gap-2">
          {(Object.keys(SPRING_PROFILES) as SpringProfileId[]).map((id) => {
            const item = SPRING_PROFILES[id];
            const active = id === springId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSpring(id)}
                className="flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: active ? tokens.primaryContainer : tokens.surfaceContainer,
                  color: active ? tokens.onPrimaryContainer : tokens.onSurface,
                  borderColor: active ? tokens.primary : tokens.outline,
                }}
              >
                <div>
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p className="text-[11px] opacity-80">{item.description}</p>
                </div>
                {active && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
