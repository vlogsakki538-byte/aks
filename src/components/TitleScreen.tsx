import React from 'react';
import { Play, Map as MapIcon } from 'lucide-react';

interface TitleScreenProps {
  hasSave: boolean;
  onStart: () => void;
  onOpenMap: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ hasSave, onStart, onOpenMap }) => {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-6 sm:p-10">
      {/* Subtle scrim gradients for crisp WCAG AA contrast over live 3D aerial view */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0c0a]/72 via-transparent to-[#0e0c0a]/88" />

      <div className="relative z-10 flex items-start justify-between">
        <div className="text-xs font-medium tracking-widest text-amber-300/90">
          Chitrakoot Dham Karwi · Uttar Pradesh
        </div>
        <div className="hidden text-xs text-stone-300/80 sm:block">
          25.1745° N · 80.8442° E
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-start gap-6 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="mb-1 font-display text-lg font-semibold tracking-wider text-amber-400">
            चित्रकूट धाम कर्वी
          </p>
          <h1
            className="font-display text-6xl font-extrabold leading-[0.9] tracking-tight text-stone-50 sm:text-8xl"
            style={{ textShadow: '0 6px 28px rgba(0,0,0,0.65)' }}
          >
            GTA <span className="text-amber-400">CHITRAKOOT</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-200/90 sm:text-base">
            Roam Ram Ghat, Kamadgiri Parikrama, Karwi Market, and Hanuman Dhara in a living 3D Indian open world.
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-3">
          <button
            onClick={onStart}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-amber-500 px-8 py-3.5 font-display text-2xl font-bold tracking-wide text-stone-950 transition-colors hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <Play className="h-5 w-5 fill-current" />
            <span className="whitespace-nowrap">{hasSave ? 'Continue' : 'Play Now'}</span>
          </button>
          <button
            onClick={onOpenMap}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-[#14110e]/85 px-5 py-3.5 text-sm font-semibold text-stone-100 transition-colors hover:bg-[#1e1914] whitespace-nowrap"
          >
            <MapIcon className="h-4 w-4 text-amber-400" />
            <span>Explore Map</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 flex flex-col gap-3">
        {/* Subtle PC keycap summary */}
        <div className="hidden items-center gap-4 border-t border-white/10 pt-3 text-xs text-stone-300/80 sm:flex">
          <span><strong className="text-stone-100">WASD</strong> Move / Drive</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-stone-100">Drag</strong> Camera</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-stone-100">E</strong> Enter / Exit Vehicle</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-stone-100">F</strong> Interact / Sit / Pray</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-stone-100">Shift</strong> Sprint</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-stone-100">Space</strong> Jump / Handbrake</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-stone-100">P / Esc</strong> Pause &amp; Map</span>
        </div>

        {/* Creator credit */}
        <div className="flex justify-center">
          <p
            className="font-display text-xs font-semibold tracking-[0.22em] text-amber-300/95 sm:text-[13px]"
            style={{ textShadow: '0 0 12px rgba(245, 158, 11, 0.48), 0 1px 4px rgba(0, 0, 0, 0.75)' }}
          >
            Made by Akash Kumar
          </p>
        </div>
      </div>
    </div>
  );
};
