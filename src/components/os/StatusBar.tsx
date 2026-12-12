import React from 'react';
import { BatteryCharging, ChevronDown, Plane, Signal, Wifi } from 'lucide-react';
import { DynamicCapsule } from './DynamicCapsule';
import { MusicTrack, OSNotification, QuickSettingsState } from '../../types/os';

interface StatusBarProps {
  timeStr: string;
  lightText: boolean;
  quickSettings: QuickSettingsState;
  batteryLevel: number;
  onPullUnifiedPulse: () => void;
  isPlaying: boolean;
  currentTrack: MusicTrack;
  timerRunning: boolean;
  timerSeconds: number;
  callActive: boolean;
  callContact: string;
  callSeconds: number;
  transientNotif: OSNotification | null;
  capsuleExpanded: boolean;
  onToggleCapsule: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onEndCall: () => void;
  onOpenMusicApp: () => void;
  onOpenClockApp: () => void;
  springConfig: { stiffness: number; damping: number; mass: number };
}

export const StatusBar: React.FC<StatusBarProps> = ({
  timeStr,
  lightText,
  quickSettings,
  batteryLevel,
  onPullUnifiedPulse,
  isPlaying,
  currentTrack,
  timerRunning,
  timerSeconds,
  callActive,
  callContact,
  callSeconds,
  transientNotif,
  capsuleExpanded,
  onToggleCapsule,
  onTogglePlay,
  onNextTrack,
  onEndCall,
  onOpenMusicApp,
  onOpenClockApp,
  springConfig,
}) => {
  const textColor = lightText ? 'text-white' : 'text-neutral-900';

  return (
    <div className={`relative z-40 w-full px-5 pt-2.5 pb-1 select-none ${textColor}`}>
      <div className="flex items-center justify-between min-h-[28px]">
        {/* Left: Crisp Tabular Clock */}
        <button
          type="button"
          onClick={onPullUnifiedPulse}
          className="flex items-center gap-1.5 text-left py-1 pr-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          title="Open Unified Pulse Sheet"
        >
          <span className="font-mono text-[13px] font-bold tracking-tight">
            {timeStr}
          </span>
          <ChevronDown className="w-3 h-3 opacity-60" />
        </button>

        {/* Center: Micro Aperture / Horizon Live Strip */}
        <div className="absolute left-1/2 -translate-x-1/2 top-2.5 flex items-center justify-center">
          <DynamicCapsule
            isPlaying={isPlaying}
            currentTrack={currentTrack}
            timerRunning={timerRunning}
            timerSeconds={timerSeconds}
            callActive={callActive}
            callContact={callContact}
            callSeconds={callSeconds}
            transientNotif={transientNotif}
            expanded={capsuleExpanded}
            onToggleExpand={onToggleCapsule}
            onTogglePlay={onTogglePlay}
            onNextTrack={onNextTrack}
            onEndCall={onEndCall}
            onOpenMusicApp={onOpenMusicApp}
            onOpenClockApp={onOpenClockApp}
            springConfig={springConfig}
          />
        </div>

        {/* Right: Connectivity + Unified Pulse Trigger */}
        <button
          type="button"
          onClick={onPullUnifiedPulse}
          className="flex items-center gap-1.5 py-1 pl-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          title="Open Unified Pulse Sheet"
        >
          {quickSettings.airplane ? (
            <Plane className="w-3.5 h-3.5" />
          ) : (
            <>
              {quickSettings.cellular && <Signal className="w-3.5 h-3.5" />}
              {quickSettings.wifi && <Wifi className="w-3.5 h-3.5" />}
            </>
          )}
          <div className="flex items-center gap-0.5">
            <BatteryCharging className="w-4 h-4" />
            <span className="font-mono text-[11px] font-bold">{batteryLevel}%</span>
          </div>
        </button>
      </div>
    </div>
  );
};
