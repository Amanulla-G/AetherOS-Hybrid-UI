import React, { useState } from 'react';
import { Delete, ExternalLink, Phone, PhoneOff, User } from 'lucide-react';
import { MaterialPalette } from '../../types/os';
import { soundEngine } from '../../utils/soundEngine';

interface PhoneAppProps {
  isDark: boolean;
  palette: MaterialPalette;
  callActive: boolean;
  callContact: string;
  callSeconds: number;
  onStartCall: (contact: string) => void;
  onEndCall: () => void;
}

function fmtCall(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PhoneApp: React.FC<PhoneAppProps> = ({
  isDark,
  palette,
  callActive,
  callContact,
  callSeconds,
  onStartCall,
  onEndCall,
}) => {
  const tokens = isDark ? palette.dark : palette.light;
  const [number, setNumber] = useState('');

  const quickContacts = [
    { name: 'Maya Lin', initials: 'ML' },
    { name: 'Devon Ortiz', initials: 'DO' },
    { name: 'Sora T.', initials: 'ST' },
  ];

  const keypad = [
    { d: '1', sub: '' },
    { d: '2', sub: 'ABC' },
    { d: '3', sub: 'DEF' },
    { d: '4', sub: 'GHI' },
    { d: '5', sub: 'JKL' },
    { d: '6', sub: 'MNO' },
    { d: '7', sub: 'PQRS' },
    { d: '8', sub: 'TUV' },
    { d: '9', sub: 'WXYZ' },
    { d: '*', sub: '' },
    { d: '0', sub: '+' },
    { d: '#', sub: '' },
  ];

  if (callActive) {
    return (
      <div
        className="h-full flex flex-col items-center justify-between px-6 py-10 text-center"
        style={{ color: tokens.onSurface }}
      >
        <div className="mt-4">
          <div
            className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center mb-4"
            style={{ backgroundColor: tokens.primaryContainer, color: tokens.onPrimaryContainer }}
          >
            <User className="w-9 h-9" />
          </div>
          <p className="text-xs font-mono uppercase" style={{ color: tokens.primary }}>
            Voice Channel Open
          </p>
          <h2 className="text-2xl font-display font-bold mt-1">{callContact}</h2>
          <p className="font-mono text-sm mt-1" style={{ color: tokens.onSurfaceVariant }}>
            {fmtCall(callSeconds)}
          </p>
        </div>

        <button
          type="button"
          onClick={onEndCall}
          className="px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg transition-transform active:scale-95"
        >
          <PhoneOff className="w-4 h-4" />
          End Call
        </button>
      </div>
    );
  }

  return (
    <div
      className="h-full flex flex-col justify-between px-4 pt-2 pb-4 select-none"
      style={{ color: tokens.onSurface }}
    >
      {/* Speed Dial Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {quickContacts.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => onStartCall(c.name)}
            className="px-3 py-2 rounded-xl border flex items-center gap-2 shrink-0 transition-transform active:scale-95"
            style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
          >
            <span
              className="w-6 h-6 rounded-lg text-[10px] font-bold flex items-center justify-center"
              style={{ backgroundColor: tokens.primaryContainer, color: tokens.onPrimaryContainer }}
            >
              {c.initials}
            </span>
            <span className="text-xs font-semibold">{c.name}</span>
          </button>
        ))}
      </div>

      {/* Number Display */}
      <div className="flex items-center justify-center gap-2 min-h-[48px] px-2">
        <span className="font-mono text-2xl font-bold tracking-tight truncate">
          {number || 'Dial Number'}
        </span>
        {number && (
          <button
            type="button"
            onClick={() => setNumber((n) => n.slice(0, -1))}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Architectural Keypad Tiles */}
      <div className="grid grid-cols-3 gap-2 max-w-[270px] mx-auto w-full my-auto">
        {keypad.map((item) => (
          <button
            key={item.d}
            type="button"
            onClick={() => {
              soundEngine.playDialKey(item.d);
              setNumber((n) => (n.length < 16 ? n + item.d : n));
            }}
            className="h-[54px] rounded-2xl border flex flex-col items-center justify-center transition-transform active:scale-92"
            style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
          >
            <span className="font-mono text-lg font-bold leading-none">{item.d}</span>
            {item.sub && (
              <span
                className="text-[9px] font-semibold tracking-wider mt-1"
                style={{ color: tokens.onSurfaceVariant }}
              >
                {item.sub}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="w-full max-w-[270px] mx-auto grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onStartCall(number || 'Maya Lin')}
          className="py-3.5 px-3 rounded-2xl font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition-transform active:scale-95"
          style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
        >
          <Phone className="w-4 h-4 shrink-0" />
          Aether Call
        </button>

        <a
          href={`tel:${number.replace(/[^0-9+*#]/g, '')}`}
          className="py-3.5 px-3 rounded-2xl border font-semibold text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95"
          style={{
            backgroundColor: tokens.surfaceContainer,
            borderColor: tokens.outline,
            color: tokens.onSurface,
          }}
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          Device Dialer
        </a>
      </div>
    </div>
  );
};
