import React, { useId } from 'react';
import { AppDefinition, AppId } from '../../types/os';

interface AppIconProps {
  app: AppDefinition;
  isDark: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  monochromeTint?: string;
  monochromeBg?: string;
  useMaterialTint?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  showLabel?: boolean;
  labelColorClass?: string;
  now?: Date;
}

const SculptedIconArtwork: React.FC<{
  id: AppId;
  now?: Date;
}> = ({ id, now }) => {
  const uid = useId().replace(/:/g, '');
  const d = now ?? new Date();
  const secDeg = d.getSeconds() * 6;
  const minDeg = d.getMinutes() * 6 + d.getSeconds() * 0.1;
  const hrDeg = (d.getHours() % 12) * 30 + d.getMinutes() * 0.5;

  switch (id) {
    case 'phone':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="52%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
            <linearGradient id={`fg-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#A7F3D0" />
            </linearGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#022C22" floodOpacity="0.45" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <circle cx="52" cy="12" r="22" fill="#34D399" fillOpacity="0.22" />
          <g filter={`url(#sh-${uid})`}>
            <path
              d="M17.5 18.5c0 15.2 12.8 28 28 28l4.6-5.4a2.4 2.4 0 00-.4-3.6l-7.2-5a2.4 2.4 0 00-3.1.3l-3.1 3.1c-4.7-2.2-8.5-6-10.7-10.7l3.1-3.1a2.4 2.4 0 00.3-3.1l-5-7.2a2.4 2.4 0 00-3.6-.4l-2.9 2.5z"
              fill={`url(#fg-${uid})`}
            />
            <path
              d="M36 16a12 12 0 0112 12"
              fill="none"
              stroke="#ECFDF5"
              strokeOpacity="0.9"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M36 22.5a5.5 5.5 0 015.5 5.5"
              fill="none"
              stroke="#A7F3D0"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case 'messages':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="48%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <linearGradient id={`glass1-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id={`glass2-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.45" />
            </linearGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#0C4A6E" floodOpacity="0.45" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <circle cx="14" cy="14" r="24" fill="#7DD3FC" fillOpacity="0.24" />
          {/* Back translucent bubble */}
          <rect
            x="22"
            y="13"
            width="29"
            height="22"
            rx="8"
            fill={`url(#glass2-${uid})`}
            stroke="#FFFFFF"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          {/* Front jewel glass bubble */}
          <g filter={`url(#sh-${uid})`}>
            <path
              d="M14 23h27a7 7 0 017 7v12a7 7 0 01-7 7H27l-7.5 5.5V49H14a7 7 0 01-7-7V30a7 7 0 017-7z"
              fill={`url(#glass1-${uid})`}
            />
            <circle cx="20.5" cy="36" r="2.5" fill="#0284C7" />
            <circle cx="27.5" cy="36" r="2.5" fill="#0EA5E9" />
            <circle cx="34.5" cy="36" r="2.5" fill="#38BDF8" />
          </g>
        </svg>
      );

    case 'gallery':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF7ED" />
              <stop offset="100%" stopColor="#FED7AA" />
            </linearGradient>
            <linearGradient id={`m1-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#9333EA" />
            </linearGradient>
            <linearGradient id={`m2-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#E11D48" />
            </linearGradient>
            <radialGradient id={`sun-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#7C2D12" floodOpacity="0.28" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <g filter={`url(#sh-${uid})`}>
            <rect x="9" y="10" width="46" height="44" rx="12" fill="#FFFFFF" />
            <rect x="12.5" y="13.5" width="39" height="33" rx="8.5" fill="#1E1B4B" />
            <circle cx="40.5" cy="22.5" r="5.5" fill={`url(#sun-${uid})`} />
            <path
              d="M12.5 40l12-13.5 9.5 10.5 7-7 10.5 11v5.5h-39z"
              fill={`url(#m1-${uid})`}
              fillOpacity="0.92"
            />
            <path
              d="M12.5 46.5l14-12 12 12z"
              fill={`url(#m2-${uid})`}
              fillOpacity="0.88"
            />
          </g>
        </svg>
      );

    case 'music':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="50%" stopColor="#BE185D" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
            <linearGradient id={`bar-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FBCFE8" />
            </linearGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#4C0519" floodOpacity="0.5" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <circle cx="48" cy="14" r="24" fill="#FB7185" fillOpacity="0.28" />
          <g filter={`url(#sh-${uid})`}>
            <rect x="14" y="25" width="6.5" height="16" rx="3.25" fill={`url(#bar-${uid})`} fillOpacity="0.88" />
            <rect x="24" y="15" width="6.5" height="34" rx="3.25" fill={`url(#bar-${uid})`} />
            <rect x="34" y="20" width="6.5" height="25" rx="3.25" fill={`url(#bar-${uid})`} fillOpacity="0.95" />
            <rect x="44" y="27" width="6.5" height="12" rx="3.25" fill={`url(#bar-${uid})`} fillOpacity="0.85" />
          </g>
        </svg>
      );

    case 'weather':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="55%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <radialGradient id={`sun-${uid}`} cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="65%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#EA580C" />
            </radialGradient>
            <linearGradient id={`cloud-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#075985" floodOpacity="0.4" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <circle cx="40" cy="22" r="14" fill="#FDE047" fillOpacity="0.22" />
          <circle cx="40" cy="22" r="10.5" fill={`url(#sun-${uid})`} />
          <g filter={`url(#sh-${uid})`}>
            <path
              d="M19 46h24.5a8.5 8.5 0 001.2-16.9A12 12 0 0021.8 29.5a8.2 8.2 0 00-2.8 16.5z"
              fill={`url(#cloud-${uid})`}
            />
          </g>
        </svg>
      );

    case 'notes':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id={`paper-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#78350F" floodOpacity="0.4" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <g filter={`url(#sh-${uid})`}>
            <path
              d="M15 11h24l10 10v30a4 4 0 01-4 4H15a4 4 0 01-4-4V15a4 4 0 014-4z"
              fill={`url(#paper-${uid})`}
            />
            <path d="M39 11v8a2 2 0 002 2h8z" fill="#F59E0B" />
            <rect x="18" y="27" width="22" height="3.2" rx="1.6" fill="#D97706" fillOpacity="0.85" />
            <rect x="18" y="35" width="26" height="3.2" rx="1.6" fill="#B45309" fillOpacity="0.45" />
            <rect x="18" y="43" width="17" height="3.2" rx="1.6" fill="#B45309" fillOpacity="0.45" />
          </g>
        </svg>
      );

    case 'clock':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
            <linearGradient id={`face-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.45" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <circle cx="32" cy="32" r="24" fill="none" stroke="#14B8A6" strokeOpacity="0.35" strokeWidth="1.5" />
          <g filter={`url(#sh-${uid})`}>
            <circle cx="32" cy="32" r="21" fill={`url(#face-${uid})`} />
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="32"
                y1="14"
                x2="32"
                y2={i % 3 === 0 ? '17.2' : '16'}
                stroke={i % 3 === 0 ? '#0F172A' : '#64748B'}
                strokeWidth={i % 3 === 0 ? '2.2' : '1.4'}
                strokeLinecap="round"
                transform={`rotate(${i * 30} 32 32)`}
              />
            ))}
            <line
              x1="32"
              y1="32"
              x2="32"
              y2="20"
              stroke="#0F172A"
              strokeWidth="3.2"
              strokeLinecap="round"
              transform={`rotate(${hrDeg} 32 32)`}
            />
            <line
              x1="32"
              y1="32"
              x2="32"
              y2="15"
              stroke="#334155"
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={`rotate(${minDeg} 32 32)`}
            />
            <line
              x1="32"
              y1="37"
              x2="32"
              y2="13.5"
              stroke="#0D9488"
              strokeWidth="1.6"
              strokeLinecap="round"
              transform={`rotate(${secDeg} 32 32)`}
            />
            <circle cx="32" cy="32" r="2.8" fill="#0D9488" />
          </g>
        </svg>
      );

    case 'calculator':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0B1120" />
            </linearGradient>
            <linearGradient id={`eq-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          {/* 4 sculpted jewel tiles */}
          <rect x="10" y="10" width="20" height="20" rx="6" fill="#334155" />
          <path d="M20 15.5v9M15.5 20h9" stroke="#F8FAFC" strokeWidth="2.6" strokeLinecap="round" />

          <rect x="34" y="10" width="20" height="20" rx="6" fill="#334155" />
          <path d="M39.5 20h9" stroke="#F8FAFC" strokeWidth="2.6" strokeLinecap="round" />

          <rect x="10" y="34" width="20" height="20" rx="6" fill="#334155" />
          <path d="M16.5 40.5l7 7M23.5 40.5l-7 7" stroke="#CBD5E1" strokeWidth="2.6" strokeLinecap="round" />

          <rect x="34" y="34" width="20" height="20" rx="6" fill={`url(#eq-${uid})`} />
          <path d="M39.5 41.5h9M39.5 46.5h9" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'camera':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3F3F46" />
              <stop offset="100%" stopColor="#18181B" />
            </linearGradient>
            <radialGradient id={`lens-${uid}`} cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="38%" stopColor="#1D4ED8" />
              <stop offset="75%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#09090B" />
            </radialGradient>
            <linearGradient id={`ring-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E4E4E7" />
              <stop offset="50%" stopColor="#71717A" />
              <stop offset="100%" stopColor="#D4D4D8" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          {/* Precision outer metallic ring */}
          <circle cx="32" cy="32" r="22" fill="#09090B" stroke={`url(#ring-${uid})`} strokeWidth="2.8" />
          <circle cx="32" cy="32" r="16" fill="#18181B" stroke="#3F3F46" strokeWidth="1.5" />
          {/* Coated optical sapphire glass */}
          <circle cx="32" cy="32" r="12.5" fill={`url(#lens-${uid})`} />
          {/* Optical specular reflections */}
          <ellipse cx="27" cy="26" rx="4.2" ry="2.4" transform="rotate(-30 27 26)" fill="#FFFFFF" fillOpacity="0.6" />
          <circle cx="37" cy="37" r="2" fill="#34D399" fillOpacity="0.65" />
          <circle cx="51" cy="13" r="2.6" fill="#FBBF24" />
        </svg>
      );

    case 'settings':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`hex-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <radialGradient id={`core-${uid}`} cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#5EEAD4" />
              <stop offset="100%" stopColor="#0D9488" />
            </radialGradient>
            <filter id={`sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#020617" floodOpacity="0.55" />
            </filter>
          </defs>
          <rect width="64" height="64" fill={`url(#bg-${uid})`} />
          <g filter={`url(#sh-${uid})`}>
            <polygon
              points="32,10 51,21 51,43 32,54 13,43 13,21"
              fill={`url(#hex-${uid})`}
            />
            <polygon
              points="32,17 45,24.5 45,39.5 32,47 19,39.5 19,24.5"
              fill="#1E293B"
            />
            <circle cx="32" cy="32" r="7.5" fill={`url(#core-${uid})`} />
            <circle cx="30" cy="30" r="2.2" fill="#FFFFFF" fillOpacity="0.65" />
          </g>
        </svg>
      );
  }
};

export const AppIcon: React.FC<AppIconProps> = ({
  app,
  isDark,
  size = 'md',
  monochromeTint,
  monochromeBg,
  useMaterialTint = false,
  onClick,
  showLabel = false,
  labelColorClass = 'text-white',
  now,
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6 rounded-[7px]',
    sm: 'w-11 h-11 rounded-[13px]',
    md: 'w-[56px] h-[56px] rounded-[17px]',
    lg: 'w-16 h-16 rounded-[20px]',
  }[size];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-2xl transition-transform duration-150 active:scale-[0.86]"
      aria-label={`Open ${app.name}`}
    >
      <div
        className={`${sizeClasses} relative overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:scale-[1.04]`}
        style={{
          boxShadow: isDark
            ? '0 10px 24px rgba(0,0,0,0.52), 0 2px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.3)'
            : '0 10px 24px rgba(0,0,0,0.24), 0 2px 6px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.45)',
        }}
      >
        {useMaterialTint && monochromeBg && monochromeTint ? (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ backgroundColor: monochromeBg, color: monochromeTint }}
          >
            <div className="w-full h-full saturate-0 contrast-125 mix-blend-multiply dark:mix-blend-screen">
              <SculptedIconArtwork id={app.id} now={now} />
            </div>
          </div>
        ) : (
          <SculptedIconArtwork id={app.id} now={now} />
        )}

        {/* Top-to-bottom subtle glass highlight & specular rim */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0.12) 100%)',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.24)',
          }}
        />
      </div>

      {app.badgeCount && app.badgeCount > 0 && size !== 'xs' ? (
        <span
          className="absolute -top-1 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-bold flex items-center justify-center shadow-md font-mono ring-2 ring-neutral-950/30"
          aria-label={`${app.badgeCount} unread`}
        >
          {app.badgeCount}
        </span>
      ) : null}

      {showLabel && (
        <span
          className={`mt-1.5 text-[11px] font-semibold tracking-tight leading-tight max-w-[68px] truncate ${labelColorClass}`}
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.75)' }}
        >
          {app.name}
        </span>
      )}
    </button>
  );
};
