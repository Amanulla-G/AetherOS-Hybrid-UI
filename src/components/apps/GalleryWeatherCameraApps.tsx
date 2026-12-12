import React, { useEffect, useRef, useState } from 'react';
import { Camera as CameraIcon, Check, CloudSun, Droplets, RotateCcw, Sun, Wind, X } from 'lucide-react';
import { MATERIAL_PALETTES } from '../../data/osDefaults';
import { MaterialPalette, MaterialSeedId } from '../../types/os';

/* ---------------- GALLERY APP ---------------- */

interface GalleryAppProps {
  isDark: boolean;
  palette: MaterialPalette;
  activeSeed: MaterialSeedId;
  capturedPhotos: string[];
  onSetWallpaper: (seed: MaterialSeedId) => void;
}

export const GalleryApp: React.FC<GalleryAppProps> = ({
  isDark,
  palette,
  activeSeed,
  capturedPhotos,
  onSetWallpaper,
}) => {
  const tokens = isDark ? palette.dark : palette.light;
  const [selectedSeed, setSelectedSeed] = useState<MaterialSeedId | null>(null);
  const [selectedCapture, setSelectedCapture] = useState<string | null>(null);

  const items = (Object.keys(MATERIAL_PALETTES) as MaterialSeedId[]).map(
    (id) => MATERIAL_PALETTES[id]
  );

  if (selectedSeed) {
    const item = MATERIAL_PALETTES[selectedSeed];
    const isCurrent = selectedSeed === activeSeed;
    return (
      <div className="h-full flex flex-col justify-between p-4" style={{ color: tokens.onSurface }}>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedSeed(null)}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ backgroundColor: tokens.surfaceContainer }}
            aria-label="Close preview"
          >
            <X className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold">{item.name}</span>
          <div className="w-9" />
        </div>

        <div className="flex-1 my-3 rounded-[28px] overflow-hidden border" style={{ borderColor: tokens.outline }}>
          <img
            src={item.wallpaperUrl}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <button
          type="button"
          onClick={() => onSetWallpaper(selectedSeed)}
          className="w-full py-3.5 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95"
          style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
        >
          {isCurrent && <Check className="w-4 h-4" />}
          {isCurrent ? 'Active System Wallpaper' : 'Set as Wallpaper & Re-Theme OS'}
        </button>
      </div>
    );
  }

  if (selectedCapture) {
    return (
      <div className="h-full flex flex-col justify-between p-4" style={{ color: tokens.onSurface }}>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedCapture(null)}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ backgroundColor: tokens.surfaceContainer }}
          >
            <X className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold">Captured Frame</span>
          <div className="w-9" />
        </div>
        <div className="flex-1 my-3 rounded-[28px] overflow-hidden">
          <img src={selectedCapture} alt="Camera capture" className="w-full h-full object-cover" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-full overflow-y-auto no-scrollbar px-4 pt-2 pb-8 flex flex-col gap-4"
      style={{ color: tokens.onSurface }}
    >
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Gallery</h1>
        <p className="text-xs mt-0.5" style={{ color: tokens.onSurfaceVariant }}>
          Tap any artwork to apply its Material You wallpaper palette
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedSeed(item.id)}
            className="relative aspect-[3/4] rounded-[22px] overflow-hidden border text-left group"
            style={{ borderColor: tokens.outline }}
          >
            <img
              src={item.wallpaperUrl}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-3 text-xs font-semibold text-white">
              {item.name}
            </span>
          </button>
        ))}

        {capturedPhotos.map((src, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedCapture(src)}
            className="relative aspect-[3/4] rounded-[22px] overflow-hidden border"
            style={{ borderColor: tokens.outline }}
          >
            <img src={src} alt={`Capture ${idx + 1}`} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};

/* ---------------- WEATHER APP ---------------- */

interface WeatherAppProps {
  isDark: boolean;
  palette: MaterialPalette;
}

const CITIES = [
  { name: 'San Francisco', temp: '21°', condition: 'Clear & Breezy', high: '23°', low: '13°', humidity: '54%', wind: '11 km/h', uv: '4 Moderate' },
  { name: 'Tokyo', temp: '14°', condition: 'Crisp Dusk', high: '16°', low: '8°', humidity: '48%', wind: '9 km/h', uv: '2 Low' },
  { name: 'London', temp: '11°', condition: 'Partly Cloudy', high: '13°', low: '7°', humidity: '71%', wind: '16 km/h', uv: '1 Low' },
];

export const WeatherApp: React.FC<WeatherAppProps> = ({ isDark, palette }) => {
  const tokens = isDark ? palette.dark : palette.light;
  const [cityIdx, setCityIdx] = useState(0);
  const city = CITIES[cityIdx];

  return (
    <div
      className="h-full overflow-y-auto no-scrollbar px-4 pt-2 pb-8 flex flex-col gap-4"
      style={{ color: tokens.onSurface }}
    >
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {CITIES.map((c, idx) => (
          <button
            key={c.name}
            type="button"
            onClick={() => setCityIdx(idx)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border"
            style={{
              backgroundColor: idx === cityIdx ? tokens.primary : tokens.surfaceContainer,
              color: idx === cityIdx ? tokens.onPrimary : tokens.onSurfaceVariant,
              borderColor: tokens.outline,
            }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Editorial Atmospheric Summary */}
      <div
        className="rounded-2xl p-5 border flex items-center justify-between"
        style={{
          backgroundColor: tokens.primaryContainer,
          color: tokens.onPrimaryContainer,
          borderColor: tokens.outline,
        }}
      >
        <div>
          <p className="text-xs font-mono uppercase opacity-75">{city.name}</p>
          <p className="font-mono text-5xl font-bold my-1">{city.temp}</p>
          <p className="text-xs font-semibold">{city.condition}</p>
          <p className="text-[11px] opacity-80 mt-0.5">
            High {city.high} · Low {city.low}
          </p>
        </div>
        <CloudSun className="w-12 h-12 opacity-90" />
      </div>

      {/* Hourly Strip */}
      <div
        className="rounded-2xl p-4 border"
        style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
      >
        <p className="text-[11px] font-mono uppercase mb-3" style={{ color: tokens.primary }}>
          Hourly Outlook
        </p>
        <div className="grid grid-cols-5 gap-2 text-center">
          {[
            { t: 'Now', v: city.temp },
            { t: '12p', v: city.high },
            { t: '3p', v: city.high },
            { t: '6p', v: '17°' },
            { t: '9p', v: city.low },
          ].map((h) => (
            <div key={h.t} className="flex flex-col items-center gap-1.5 py-1">
              <span className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                {h.t}
              </span>
              <Sun className="w-4 h-4" style={{ color: tokens.primary }} />
              <span className="font-mono text-xs font-bold">{h.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Atmospheric Metrics */}
      <div className="grid grid-cols-3 gap-2.5">
        <div
          className="rounded-2xl p-3.5 border"
          style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
        >
          <Droplets className="w-4 h-4 mb-1.5" style={{ color: tokens.primary }} />
          <p className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>Humidity</p>
          <p className="font-mono text-sm font-bold mt-0.5">{city.humidity}</p>
        </div>
        <div
          className="rounded-2xl p-3.5 border"
          style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
        >
          <Wind className="w-4 h-4 mb-1.5" style={{ color: tokens.primary }} />
          <p className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>Wind</p>
          <p className="font-mono text-sm font-bold mt-0.5">{city.wind}</p>
        </div>
        <div
          className="rounded-2xl p-3.5 border"
          style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
        >
          <Sun className="w-4 h-4 mb-1.5" style={{ color: tokens.primary }} />
          <p className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>UV Index</p>
          <p className="font-mono text-sm font-bold mt-0.5">{city.uv}</p>
        </div>
      </div>
    </div>
  );
};

/* ---------------- CAMERA APP ---------------- */

interface CameraAppProps {
  onCapturePhoto: (dataUrl: string) => void;
  onOpenGallery: () => void;
}

export const CameraApp: React.FC<CameraAppProps> = ({ onCapturePhoto, onOpenGallery }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasStream, setHasStream] = useState(false);
  const [mode, setMode] = useState<'Video' | 'Photo' | 'Portrait'>('Photo');
  const [lens, setLens] = useState<'0.5' | '1x' | '2'>('1x');
  const [flashBlink, setFlashBlink] = useState(false);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          activeStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasStream(true);
          }
        })
        .catch(() => {
          setHasStream(false);
        });
    }
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleShutter = () => {
    setFlashBlink(true);
    setTimeout(() => setFlashBlink(false), 180);

    if (hasStream && videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 480;
      canvas.height = videoRef.current.videoHeight || 640;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        onCapturePhoto(canvas.toDataURL('image/jpeg', 0.85));
      }
    }
  };

  const scaleFactor = lens === '0.5' ? 0.92 : lens === '2' ? 1.35 : 1;

  return (
    <div className="h-full bg-black text-white flex flex-col justify-between p-4 pb-5 select-none relative">
      {/* Viewfinder */}
      <div className="relative flex-1 rounded-[28px] overflow-hidden bg-neutral-900 border border-white/10 flex items-center justify-center">
        {hasStream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transition-transform duration-300"
            style={{ transform: `scale(${scaleFactor})` }}
          />
        ) : (
          <div className="flex flex-col items-center text-center px-6">
            <div className="w-14 h-14 rounded-full border border-white/25 flex items-center justify-center mb-3">
              <CameraIcon className="w-6 h-6 text-white/75" />
            </div>
            <p className="text-xs font-medium text-white/85">Pro Camera Ready</p>
            <p className="text-[11px] text-white/50 mt-1">
              Allow camera access for live optical preview
            </p>
          </div>
        )}

        {/* Rule-of-thirds Hairline Grid */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div key={idx} className="border border-white/[0.06]" />
          ))}
        </div>

        {/* Lens Selector */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/55 backdrop-blur-md">
          {(['0.5', '1x', '2'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLens(l)}
              className={`w-7 h-7 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center transition-all ${
                lens === l ? 'bg-black/70 text-[#FFD60A] scale-105' : 'text-white/80'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {flashBlink && <div className="absolute inset-0 bg-white/85 pointer-events-none" />}
      </div>

      {/* Modes & Shutter */}
      <div className="pt-4 flex flex-col items-center gap-4">
        <div className="flex items-center gap-5 text-xs font-semibold tracking-wide">
          {(['Video', 'Photo', 'Portrait'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`transition-colors ${
                mode === m ? 'text-[#FFD60A]' : 'text-white/60 hover:text-white'
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="w-full flex items-center justify-between px-4">
          <button
            type="button"
            onClick={onOpenGallery}
            className="w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 ring-1 ring-white/20 overflow-hidden flex items-center justify-center text-[10px] font-medium"
          >
            Photos
          </button>

          <button
            type="button"
            onClick={handleShutter}
            className="w-[70px] h-[70px] rounded-full border-[3.5px] border-white flex items-center justify-center transition-transform active:scale-90"
            aria-label="Capture photo"
          >
            <div className="w-[56px] h-[56px] rounded-full bg-white" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('Photo');
              setLens('1x');
            }}
            className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
            aria-label="Reset camera"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
