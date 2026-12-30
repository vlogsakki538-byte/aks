import React, { useRef, useState } from 'react';
import { Car, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Volume2 } from 'lucide-react';
import { MobileInputState } from '../game/engine';

interface MobileControlsProps {
  visible: boolean;
  inVehicle: boolean;
  mobileInput: MobileInputState;
  onEnterExit: () => void;
  onJump: () => void;
  onInteract: () => void;
  onHorn: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  visible,
  inVehicle,
  mobileInput,
  onEnterExit,
  onJump,
  onInteract,
  onHorn,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointer = useRef<number | null>(null);

  if (!visible) return null;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.42;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    setKnob({ x: dx, y: dy });
    mobileInput.moveX = dx / maxR;
    mobileInput.moveY = -dy / maxR;
  };

  const resetStick = () => {
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    mobileInput.moveX = 0;
    mobileInput.moveY = 0;
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* Left thumb zone */}
      {!inVehicle ? (
        <div
          ref={padRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            activePointer.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateStick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (activePointer.current !== e.pointerId) return;
            e.stopPropagation();
            updateStick(e.clientX, e.clientY);
          }}
          onPointerUp={resetStick}
          onPointerCancel={resetStick}
          className="pointer-events-auto absolute bottom-36 left-5 flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/25 bg-[#12100d]/55"
        >
          <div
            className="h-12 w-12 rounded-full border border-amber-300/70 bg-amber-500/75"
            style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
          />
        </div>
      ) : (
        <div className="pointer-events-auto absolute bottom-36 left-4 flex items-center gap-3">
          <button
            onPointerDown={(e) => { e.stopPropagation(); mobileInput.steer = -1; }}
            onPointerUp={() => { mobileInput.steer = 0; }}
            onPointerCancel={() => { mobileInput.steer = 0; }}
            className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-[#12100d]/80 text-stone-100 active:bg-amber-500 active:text-stone-950"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <button
            onPointerDown={(e) => { e.stopPropagation(); mobileInput.steer = 1; }}
            onPointerUp={() => { mobileInput.steer = 0; }}
            onPointerCancel={() => { mobileInput.steer = 0; }}
            className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-[#12100d]/80 text-stone-100 active:bg-amber-500 active:text-stone-950"
          >
            <ArrowRight className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* Right thumb action buttons */}
      <div className="pointer-events-auto absolute bottom-6 right-4 flex flex-col items-end gap-2.5">
        <div className="flex items-center gap-2">
          {inVehicle && (
            <button
              onPointerDown={(e) => { e.stopPropagation(); onHorn(); }}
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-[#12100d]/82 text-amber-300"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          )}
          <button
            onPointerDown={(e) => { e.stopPropagation(); onEnterExit(); }}
            className="flex h-12 items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500 px-3.5 text-xs font-bold text-stone-950"
          >
            <Car className="h-4 w-4" />
            <span>{inVehicle ? 'Exit' : 'Drive'}</span>
          </button>
        </div>

        {!inVehicle ? (
          <div className="flex items-center gap-2">
            <button
              onPointerDown={(e) => { e.stopPropagation(); mobileInput.sprint = true; }}
              onPointerUp={() => { mobileInput.sprint = false; }}
              onPointerCancel={() => { mobileInput.sprint = false; }}
              className="flex h-12 w-14 items-center justify-center rounded-xl border border-white/20 bg-[#12100d]/80 text-xs font-bold text-stone-100 active:bg-amber-500 active:text-stone-950"
            >
              Run
            </button>
            <button
              onPointerDown={(e) => { e.stopPropagation(); onInteract(); }}
              className="flex h-12 w-14 items-center justify-center rounded-xl border border-white/20 bg-[#12100d]/80 text-xs font-bold text-amber-300"
            >
              Act
            </button>
            <button
              onPointerDown={(e) => { e.stopPropagation(); onJump(); }}
              className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/25 bg-[#12100d]/84 text-xs font-bold text-stone-100 active:bg-amber-500 active:text-stone-950"
            >
              Jump
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <button
              onPointerDown={(e) => { e.stopPropagation(); mobileInput.brake = 1; mobileInput.handbrake = true; }}
              onPointerUp={() => { mobileInput.brake = 0; mobileInput.handbrake = false; }}
              onPointerCancel={() => { mobileInput.brake = 0; mobileInput.handbrake = false; }}
              className="flex h-14 w-14 items-center justify-center rounded-xl border border-red-400/50 bg-red-900/80 text-xs font-bold text-red-100 active:bg-red-500"
            >
              <ArrowDown className="h-6 w-6" />
            </button>
            <button
              onPointerDown={(e) => { e.stopPropagation(); mobileInput.throttle = 1; }}
              onPointerUp={() => { mobileInput.throttle = 0; }}
              onPointerCancel={() => { mobileInput.throttle = 0; }}
              className="flex h-16 w-16 items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-700/85 text-xs font-bold text-emerald-50 active:bg-emerald-500"
            >
              <ArrowUp className="h-7 w-7" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
