import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Columns2, Layers, Trash2, X } from 'lucide-react';
import { AppDefinition, AppId, MaterialPalette } from '../../types/os';
import { AppIcon } from './AppIcon';

interface AppSwitcherProps {
  recentApps: AppId[];
  allApps: AppDefinition[];
  isDark: boolean;
  palette: MaterialPalette;
  onSelectApp: (appId: AppId) => void;
  onLaunchSplitScreen: (topApp: AppId, bottomApp: AppId) => void;
  onCloseApp: (appId: AppId) => void;
  onClearAll: () => void;
  onDismissSwitcher: () => void;
  springConfig: { stiffness: number; damping: number; mass: number };
}

export const AppSwitcher: React.FC<AppSwitcherProps> = ({
  recentApps,
  allApps,
  isDark,
  palette,
  onSelectApp,
  onLaunchSplitScreen,
  onCloseApp,
  onClearAll,
  onDismissSwitcher,
  springConfig,
}) => {
  const tokens = isDark ? palette.dark : palette.light;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-40 bg-neutral-950/75 backdrop-blur-2xl flex flex-col justify-between pt-14 pb-5 px-4 select-none"
      onClick={onDismissSwitcher}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-2 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="text-base font-display font-bold">Spatial Workspace</p>
          <p className="text-[11px] text-white/65">
            Swipe card up to close · Tap Split View to pair two apps
          </p>
        </div>
        {recentApps.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/22 text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Horizontal Card Deck */}
      <div
        className="flex-1 flex items-center overflow-x-auto no-scrollbar gap-4 px-3 py-4 snap-x snap-mandatory"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimatePresence mode="popLayout">
          {recentApps.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full flex flex-col items-center justify-center text-center text-white/75"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-3">
                <Layers className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-white">Workspace Clear</p>
              <p className="text-xs text-white/60 mt-1">
                Open any app from Horizon Home to manage it here.
              </p>
            </motion.div>
          ) : (
            recentApps.map((appId, index) => {
              const app = allApps.find((a) => a.id === appId);
              if (!app) return null;
              const partnerApp = recentApps.find((id) => id !== appId) ?? 'calculator';

              return (
                <motion.div
                  key={appId}
                  layout
                  initial={{ opacity: 0, scale: 0.88, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, y: -220, scale: 0.85 }}
                  transition={{
                    type: 'spring',
                    stiffness: springConfig.stiffness,
                    damping: springConfig.damping,
                    delay: index * 0.03,
                  }}
                  drag="y"
                  dragConstraints={{ top: -240, bottom: 30 }}
                  dragElastic={0.25}
                  onDragEnd={(_, info) => {
                    if (info.offset.y < -95 || info.velocity.y < -400) {
                      onCloseApp(appId);
                    }
                  }}
                  onClick={() => onSelectApp(appId)}
                  className="snap-center shrink-0 w-[238px] h-[410px] rounded-[28px] overflow-hidden border shadow-2xl flex flex-col cursor-pointer"
                  style={{
                    backgroundColor: tokens.surface,
                    color: tokens.onSurface,
                    borderColor: tokens.outline,
                  }}
                >
                  <div
                    className="px-4 py-3 flex items-center justify-between border-b"
                    style={{
                      backgroundColor: tokens.surfaceContainer,
                      borderColor: tokens.outline,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <AppIcon app={app} isDark={isDark} size="xs" />
                      <span className="text-xs font-bold">{app.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseApp(appId);
                      }}
                      className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10"
                      aria-label={`Close ${app.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between">
                    <div className="flex flex-col gap-2.5">
                      <div
                        className="w-16 h-2.5 rounded-full"
                        style={{ backgroundColor: tokens.primaryContainer }}
                      />
                      <div
                        className="w-full h-24 rounded-2xl p-3 flex flex-col justify-between"
                        style={{ backgroundColor: tokens.surfaceContainer }}
                      >
                        <div
                          className="w-1/2 h-2 rounded-full opacity-50"
                          style={{ backgroundColor: tokens.onSurfaceVariant }}
                        />
                        <div
                          className="w-3/4 h-2 rounded-full opacity-30"
                          style={{ backgroundColor: tokens.onSurfaceVariant }}
                        />
                      </div>
                      <div
                        className="w-full h-16 rounded-2xl"
                        style={{ backgroundColor: tokens.surfaceContainerHigh }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onLaunchSplitScreen(appId, partnerApp);
                      }}
                      className="w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                      style={{
                        backgroundColor: tokens.primaryContainer,
                        color: tokens.onPrimaryContainer,
                      }}
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      Pair in Split View
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onDismissSwitcher}
          className="px-5 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-xs font-semibold text-white transition-colors"
        >
          Return to Horizon Home
        </button>
      </div>
    </motion.div>
  );
};
