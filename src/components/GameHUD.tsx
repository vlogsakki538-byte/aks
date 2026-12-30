import React, { useEffect, useRef } from 'react';
import {
  Pause,
  Star,
  Sun,
  Moon,
  CloudRain,
  CloudFog,
  Volume2,
  VolumeX,
  Lightbulb,
  MapPin,
} from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onAttachMinimap: (canvas: HTMLCanvasElement | null) => void;
  onActionPrimary: () => void;
  onActionSecondary: () => void;
  onToggleLights: () => void;
  onHorn: () => void;
  onRespawn: () => void;
}

function formatClock(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  muted,
  onPause,
  onToggleMute,
  onAttachMinimap,
  onActionPrimary,
  onActionSecondary,
  onToggleLights,
  onHorn,
  onRespawn,
}) => {
  const minimapRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    onAttachMinimap(minimapRef.current);
    return () => onAttachMinimap(null);
  }, [onAttachMinimap]);

  if (hud.mode === 'title') return null;

  if (hud.mode === 'wasted') {
    return (
      <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0e0c0a]/82 p-6 text-center">
        <h2 className="font-display text-7xl font-extrabold tracking-wide text-red-500 sm:text-8xl">
          KNOCKED OUT
        </h2>
        <p className="mt-2 text-sm text-stone-300">
          UP Police caught you during pursuit in Chitrakoot.
        </p>
        <button
          onClick={onRespawn}
          className="mt-8 cursor-pointer rounded-lg bg-amber-500 px-8 py-3 font-display text-xl font-bold text-stone-950 hover:bg-amber-400"
        >
          Recover at District Hospital
        </button>
      </div>
    );
  }

  const isNight = hud.timeOfDay < 5.5 || hud.timeOfDay > 19.2;
  const WeatherIcon =
    hud.weather === 'monsoon'
      ? CloudRain
      : hud.weather === 'mist'
        ? CloudFog
        : isNight
          ? Moon
          : Sun;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* Top-Left: Active Mission Tracker */}
      <div className="absolute left-3 top-3 max-w-[260px] sm:left-4 sm:top-4 sm:max-w-xs">
        {hud.activeMission && (
          <div className="rounded-lg border border-amber-500/30 bg-[#12100d]/84 px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-amber-400">
              <span className="truncate">{hud.activeMission.title}</span>
              <span className="font-mono-num shrink-0 text-stone-300">
                {hud.activeMission.stepIndex + 1}/{hud.activeMission.totalSteps}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium leading-snug text-stone-100">
              {hud.activeMission.stepLabel}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-400">
              <MapPin className="h-3 w-3 text-amber-400" />
              <span className="font-mono-num">{hud.activeMission.distanceM} m</span>
            </div>
          </div>
        )}
      </div>

      {/* Top-Center Notification Toast */}
      {hud.notification && (
        <div className="absolute left-1/2 top-3 z-20 w-[90vw] max-w-sm -translate-x-1/2 sm:top-4">
          <div className="rounded-lg border border-white/15 bg-[#12100d]/90 px-4 py-2.5 text-center">
            <div
              className={`font-display text-lg font-bold leading-tight tracking-wide ${
                hud.notification.accent === 'emerald'
                  ? 'text-emerald-400'
                  : hud.notification.accent === 'red'
                    ? 'text-red-400'
                    : hud.notification.accent === 'sky'
                      ? 'text-sky-400'
                      : 'text-amber-400'
              }`}
            >
              {hud.notification.title}
            </div>
            <div className="mt-0.5 text-xs text-stone-200">{hud.notification.message}</div>
          </div>
        </div>
      )}

      {/* Top-Right: Money, Wanted Stars, Time, Pause */}
      <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5 sm:right-4 sm:top-4">
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="rounded-lg border border-white/12 bg-[#12100d]/84 px-3 py-1.5 text-right">
            <div className="font-mono-num text-base font-bold leading-none text-emerald-400 sm:text-lg">
              ₹{hud.money.toLocaleString('en-IN')}
            </div>
          </div>
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-[#12100d]/84 text-stone-200 hover:bg-[#1e1a15]"
          >
            {muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            onClick={onPause}
            aria-label="Open Pause Menu and Map"
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/35 bg-[#12100d]/88 px-3 text-xs font-semibold text-amber-300 hover:bg-[#1e1a15]"
          >
            <Pause className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>

        {/* Clock & Weather readout */}
        <div className="flex items-center gap-2 rounded-md bg-[#12100d]/72 px-2.5 py-1 text-[11px] text-stone-200">
          <WeatherIcon className="h-3.5 w-3.5 text-amber-300" />
          <span className="font-mono-num">{formatClock(hud.timeOfDay)}</span>
        </div>

        {/* Static Wanted Stars */}
        {hud.wantedLevel > 0 && (
          <div className="flex items-center gap-1 rounded-md border border-red-500/40 bg-[#180c0c]/88 px-2.5 py-1">
            {[1, 2, 3, 4].map((n) => (
              <Star
                key={n}
                className={`h-4 w-4 ${
                  n <= hud.wantedLevel ? 'fill-red-500 text-red-400' : 'text-stone-600'
                }`}
              />
            ))}
            <span className="ml-1 text-[11px] font-semibold text-red-300">UP Police</span>
          </div>
        )}
      </div>

      {/* Bottom-Left: Minimap + Compass + Location + Health & Stamina */}
      <div className="absolute bottom-3 left-3 flex flex-col gap-1.5 sm:bottom-4 sm:left-4">
        <div className="relative overflow-hidden rounded-lg border border-amber-500/45 bg-[#0f0d0a]/94 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div className="pointer-events-none absolute left-1/2 top-1 z-10 -translate-x-1/2 rounded bg-[#0f0d0a]/90 px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-amber-400">
            N
          </div>
          <canvas
            ref={minimapRef}
            width={176}
            height={176}
            className="block h-[132px] w-[132px] sm:h-[172px] sm:w-[172px]"
          />
          <div className="flex gap-1 border-t border-white/10 bg-[#0d0b08] p-1">
            <div className="h-2 flex-1 overflow-hidden rounded-sm bg-stone-800" title="Health">
              <div
                className="h-full bg-emerald-500 transition-all duration-150"
                style={{ width: `${(hud.health / hud.maxHealth) * 100}%` }}
              />
            </div>
            <div className="h-2 w-12 overflow-hidden rounded-sm bg-stone-800" title="Stamina">
              <div
                className="h-full bg-amber-400 transition-all duration-150"
                style={{ width: `${hud.stamina}%` }}
              />
            </div>
          </div>
        </div>
        <div className="max-w-[196px] rounded-md border border-white/10 bg-[#0f0d0a]/88 px-2.5 py-1.5 sm:max-w-[238px]">
          <div className="truncate text-xs font-semibold text-stone-100">{hud.locationName}</div>
          <div className="truncate text-[10px] text-amber-400/90">{hud.locationHindi}</div>
        </div>
      </div>

      {/* Bottom-Center: Context Action Prompt */}
      {hud.prompt && (
        <div className="pointer-events-auto absolute bottom-24 left-1/2 -translate-x-1/2 sm:bottom-5">
          <button
            onClick={hud.prompt.key === 'E' ? onActionPrimary : onActionSecondary}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-amber-400/45 bg-[#12100d]/90 px-4 py-2 text-xs font-semibold text-stone-100 hover:bg-[#1e1a15] whitespace-nowrap"
          >
            <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-stone-950">
              {hud.prompt.key}
            </span>
            <span>{hud.prompt.label}</span>
          </button>
        </div>
      )}

      {/* Bottom-Right: Premium Arc Tachometer & Digital Speedometer when driving */}
      {hud.inVehicle && (() => {
        const rpmRatio = Math.min(1, hud.speedKmh / 150);
        const arcLen = 188.5;
        const dashOffset = arcLen * (1 - rpmRatio);
        return (
          <div className="absolute bottom-3 right-3 hidden flex-col items-end gap-1.5 sm:bottom-4 sm:right-4 sm:flex">
            <div className="min-w-[192px] rounded-lg border border-white/15 bg-[#0f0d0a]/92 px-4 py-3 text-right shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="truncate text-amber-400">{hud.vehicleName}</span>
                <span className="font-mono-num text-stone-400">G{hud.gear}</span>
              </div>
              <div className="relative mt-1 flex items-center justify-center">
                <svg viewBox="0 0 140 80" className="h-[74px] w-[140px]" aria-hidden="true">
                  <path
                    d="M 10 70 A 60 60 0 0 1 130 70"
                    fill="none"
                    stroke="#292524"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 10 70 A 60 60 0 0 1 130 70"
                    fill="none"
                    stroke={rpmRatio > 0.8 ? '#ef4444' : '#f59e0b'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={arcLen}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <div className="absolute bottom-0.5 flex flex-col items-center">
                  <span className="font-mono-num font-display text-4xl font-extrabold leading-none text-stone-50">
                    {hud.speedKmh}
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider text-stone-400">KM/H</span>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-stone-300">
                <span className="truncate text-[10px] text-stone-400">{hud.vehicleHindi}</span>
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <button
                    onClick={onHorn}
                    className="cursor-pointer rounded bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-stone-200 hover:bg-stone-700"
                  >
                    H Horn
                  </button>
                  <button
                    onClick={onToggleLights}
                    className={`flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ${
                      hud.headlightsOn ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                    }`}
                  >
                    <Lightbulb className="h-3 w-3" />
                    <span>L</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
