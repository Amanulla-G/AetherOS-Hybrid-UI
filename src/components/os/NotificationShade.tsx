import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BellOff, CheckCheck, X } from 'lucide-react';
import { AppId, MaterialPalette, OSNotification } from '../../types/os';

interface NotificationShadeProps {
  isDark: boolean;
  palette: MaterialPalette;
  notifications: OSNotification[];
  dateStr: string;
  timeStr: string;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onOpenApp: (appId: AppId) => void;
  onClose: () => void;
  springConfig: { stiffness: number; damping: number; mass: number };
}

export const NotificationShade: React.FC<NotificationShadeProps> = ({
  notifications,
  dateStr,
  timeStr,
  onDismiss,
  onClearAll,
  onOpenApp,
  onClose,
  springConfig,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-50 bg-black/50 backdrop-blur-3xl saturate-150 flex flex-col justify-between p-5 pt-12 text-white"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -24, opacity: 0 }}
        transition={{
          type: 'spring',
          stiffness: springConfig.stiffness,
          damping: springConfig.damping,
          mass: springConfig.mass,
        }}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col h-full overflow-hidden"
      >
        <div className="flex items-center justify-between px-1 mb-4">
          <div>
            <p className="text-2xl font-display font-bold font-mono">{timeStr}</p>
            <p className="text-xs text-white/75">{dateStr}</p>
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 ring-1 ring-white/20 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 ring-1 ring-white/20 flex items-center justify-center transition-colors"
              aria-label="Close notifications"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-2.5 pb-6">
          <AnimatePresence initial={false}>
            {notifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="my-auto flex flex-col items-center justify-center text-center text-white/75 py-12"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/12 flex items-center justify-center mb-3">
                  <BellOff className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-white">No Older Notifications</p>
              </motion.div>
            ) : (
              notifications.map((notif) => (
                <motion.div
                  key={notif.id}
                  layout
                  initial={{ opacity: 0, y: -10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 80, scale: 0.92 }}
                  transition={{
                    type: 'spring',
                    stiffness: springConfig.stiffness,
                    damping: springConfig.damping,
                  }}
                  className="rounded-[22px] p-4 bg-white/14 backdrop-blur-2xl ring-1 ring-white/22 shadow-lg cursor-pointer transition-transform active:scale-[0.98]"
                  onClick={() => {
                    onOpenApp(notif.appId);
                    onClose();
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-white/75">
                      <span className="font-semibold text-white">{notif.appName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{notif.timestamp}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDismiss(notif.id);
                      }}
                      className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                      aria-label="Dismiss notification"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-white">{notif.title}</p>
                  <p className="text-xs mt-0.5 leading-relaxed text-white/85">{notif.body}</p>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="flex flex-col items-center gap-1.5 pt-2">
        <div className="w-28 h-1.5 rounded-full bg-white/80" />
      </div>
    </motion.div>
  );
};
