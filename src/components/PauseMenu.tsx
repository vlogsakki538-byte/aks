import React, { useState } from 'react';
import {
  X,
  MapPin,
  Navigation,
  Car,
  Shirt,
  Flag,
  Sliders,
  Check,
  Lock,
} from 'lucide-react';
import {
  GameSettings,
  HudSnapshot,
  OUTFITS,
  OutfitId,
  VEHICLE_SPECS,
  VehicleType,
  WeatherMode,
} from '../game/types';
import { LANDMARKS, MISSIONS, RIVER_POINTS, ROAD_SEGMENTS } from '../game/worldData';

export type PauseTab = 'map' | 'missions' | 'vehicles' | 'wardrobe' | 'settings';

interface PauseMenuProps {
  hud: HudSnapshot;
  settings: GameSettings;
  initialTab?: PauseTab;
  onResume: () => void;
  onFastTravel: (landmarkId: string) => void;
  onSetWaypoint: (landmarkId: string) => void;
  onStartMission: (id: string) => void;
  onSummonVehicle: (type: VehicleType) => void;
  onSelectOutfit: (id: OutfitId) => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onSetTime: (hour: number) => void;
  onSetWeather: (w: WeatherMode) => void;
  onResetSave: () => void;
}

const ALL_VEHICLES: VehicleType[] = [
  'royal_enfield',
  'sports_bike',
  'sedan',
  'scorpio',
  'thar',
  'bolero',
  'auto',
  'e_rickshaw',
  'bus',
  'truck',
  'police',
];

export const PauseMenu: React.FC<PauseMenuProps> = ({
  hud,
  settings,
  initialTab = 'map',
  onResume,
  onFastTravel,
  onSetWaypoint,
  onStartMission,
  onSummonVehicle,
  onSelectOutfit,
  onUpdateSettings,
  onSetTime,
  onSetWeather,
  onResetSave,
}) => {
  const [tab, setTab] = useState<PauseTab>(initialTab);
  const [selectedLandmark, setSelectedLandmark] = useState<string>(LANDMARKS[8].id); // Ram Ghat default

  const lm = LANDMARKS.find((l) => l.id === selectedLandmark) ?? LANDMARKS[0];
  const mapCoord = (wx: number, wz: number): [number, number] => [
    ((wx + 620) / 1240) * 600,
    ((wz + 580) / 1320) * 520,
  ];

  const tabs: Array<{ id: PauseTab; label: string; Icon: React.ElementType }> = [
    { id: 'map', label: 'Map', Icon: MapPin },
    { id: 'missions', label: 'Missions', Icon: Flag },
    { id: 'vehicles', label: 'Vehicles', Icon: Car },
    { id: 'wardrobe', label: 'Wardrobe', Icon: Shirt },
    { id: 'settings', label: 'Settings', Icon: Sliders },
  ];

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#0c0a08]/90 p-3 sm:p-6">
      <div className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-amber-500/25 bg-[#15120f]">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 overflow-x-auto">
            <h2 className="font-display text-2xl font-extrabold tracking-wide text-amber-400 whitespace-nowrap shrink-0">
              GTA CHITRAKOOT
            </h2>
            <nav className="flex items-center gap-1">
              {tabs.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    tab === id
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-stone-300 hover:bg-white/10 hover:text-stone-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
          <button
            onClick={onResume}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-100 hover:bg-stone-700 whitespace-nowrap shrink-0"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Resume</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'map' && (
            <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
              <div className="overflow-hidden rounded-lg border border-white/10 bg-[#191d16]">
                <svg viewBox="0 0 600 520" className="h-full w-full select-none">
                  {/* Kamadgiri Hill */}
                  <circle cx={mapCoord(-315, 80)[0]} cy={mapCoord(-315, 80)[1]} r={44} fill="#2c4a26" opacity={0.85} />
                  {/* Mandakini River */}
                  <polyline
                    points={RIVER_POINTS.map(([x, z]) => mapCoord(x, z).join(',')).join(' ')}
                    fill="none"
                    stroke="#0e7490"
                    strokeWidth={14}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Roads */}
                  {ROAD_SEGMENTS.map((seg) => {
                    const [ax, ay] = mapCoord(seg.a[0], seg.a[1]);
                    const [bx, by] = mapCoord(seg.b[0], seg.b[1]);
                    return (
                      <line
                        key={seg.id}
                        x1={ax}
                        y1={ay}
                        x2={bx}
                        y2={by}
                        stroke={seg.kind === 'parikrama' ? '#c28852' : '#78716c'}
                        strokeWidth={seg.kind === 'highway' ? 3.5 : 2.2}
                      />
                    );
                  })}
                  {/* Landmarks */}
                  {LANDMARKS.map((item) => {
                    const [mx, my] = mapCoord(item.x, item.z);
                    const active = item.id === selectedLandmark;
                    return (
                      <g
                        key={item.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedLandmark(item.id)}
                      >
                        <circle
                          cx={mx}
                          cy={my}
                          r={active ? 9 : 6}
                          fill={item.color}
                          stroke={active ? '#ffffff' : '#12100d'}
                          strokeWidth={active ? 2.5 : 1.5}
                        />
                        <text
                          x={mx + 10}
                          y={my + 4}
                          fontSize={10}
                          fill="#f5f5f4"
                          fontWeight={active ? 700 : 500}
                        >
                          {item.name.replace('Chitrakoot Dham Karwi ', 'Karwi ').replace('Chitrakoot ', '')}
                        </text>
                      </g>
                    );
                  })}
                  {/* Player Position */}
                  <circle
                    cx={mapCoord(hud.playerX, hud.playerZ)[0]}
                    cy={mapCoord(hud.playerX, hud.playerZ)[1]}
                    r={6.5}
                    fill="#ffffff"
                    stroke="#f59e0b"
                    strokeWidth={3}
                  />
                </svg>
              </div>

              <div className="flex flex-col justify-between gap-4">
                <div className="rounded-lg border border-white/10 bg-stone-900/60 p-4">
                  <div className="text-xs font-medium text-amber-400">
                    {lm.hindiName} · {lm.lat.toFixed(4)}°N, {lm.lon.toFixed(4)}°E
                  </div>
                  <h3 className="mt-1 font-display text-3xl font-bold text-stone-50">
                    {lm.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-300">{lm.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => onFastTravel(lm.id)}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-amber-400"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Fast Travel</span>
                    </button>
                    <button
                      onClick={() => {
                        onSetWaypoint(lm.id);
                        onResume();
                      }}
                      className="cursor-pointer rounded-lg border border-white/15 bg-stone-800 px-4 py-2 text-xs font-semibold text-stone-100 hover:bg-stone-700"
                    >
                      Set GPS Route
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-white/10 bg-stone-900/40 p-3">
                    <div className="font-mono-num text-xl font-bold text-amber-400">
                      {hud.discoveredLandmarks.length}/{LANDMARKS.length}
                    </div>
                    <div className="text-[11px] text-stone-400">Discovered</div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-stone-900/40 p-3">
                    <div className="font-mono-num text-xl font-bold text-emerald-400">
                      {hud.stats.distanceKm.toFixed(1)} km
                    </div>
                    <div className="text-[11px] text-stone-400">Distance</div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-stone-900/40 p-3">
                    <div className="font-mono-num text-xl font-bold text-sky-400">
                      {hud.completedMissions.length}/{MISSIONS.length}
                    </div>
                    <div className="text-[11px] text-stone-400">Missions</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'missions' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {MISSIONS.map((m) => {
                const done = hud.completedMissions.includes(m.id);
                const active = hud.activeMission?.id === m.id;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col justify-between rounded-lg border p-4 ${
                      active
                        ? 'border-amber-400/60 bg-amber-500/10'
                        : 'border-white/10 bg-stone-900/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-stone-400">
                        <span className="capitalize">{m.category} · {m.hindiTitle}</span>
                        <span className="font-mono-num font-bold text-emerald-400">
                          ₹{m.rewardMoney.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-bold text-stone-100">
                        {m.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-stone-300">{m.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[11px] text-stone-400">
                        {m.unlockVehicle
                          ? `Unlocks ${VEHICLE_SPECS[m.unlockVehicle].name}`
                          : `${m.steps.length} objectives`}
                      </span>
                      <button
                        onClick={() => onStartMission(m.id)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
                      >
                        {done && <Check className="h-3.5 w-3.5" />}
                        <span>{active ? 'Active' : done ? 'Replay' : 'Start'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'vehicles' && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_VEHICLES.map((type) => {
                const spec = VEHICLE_SPECS[type];
                const unlocked = hud.unlockedVehicles.includes(type);
                return (
                  <div
                    key={type}
                    className="flex flex-col justify-between rounded-lg border border-white/10 bg-stone-900/55 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-stone-400">
                        <span>{spec.hindiName}</span>
                        <span className="font-mono-num">{spec.maxSpeedKmh} km/h</span>
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-bold text-stone-100">
                        {spec.name}
                      </h3>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded bg-stone-800">
                        <div
                          className="h-full bg-amber-500"
                          style={{ width: `${Math.min(100, (spec.maxSpeedKmh / 160) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => onSummonVehicle(type)}
                      className={`mt-4 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${
                        unlocked
                          ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                          : 'border border-amber-500/35 bg-stone-800 text-amber-300 hover:bg-stone-700'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Car className="h-3.5 w-3.5" />
                          <span>Summon Now</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>Unlock · ₹{spec.cost.toLocaleString('en-IN')}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'wardrobe' && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {OUTFITS.map((o) => {
                const unlocked = hud.unlockedOutfits.includes(o.id);
                const wearing = hud.outfitId === o.id;
                return (
                  <div
                    key={o.id}
                    className={`flex flex-col justify-between rounded-lg border p-4 ${
                      wearing ? 'border-amber-400 bg-amber-500/10' : 'border-white/10 bg-stone-900/55'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-6 w-6 rounded border border-white/20"
                          style={{ backgroundColor: `#${o.shirtColor.toString(16).padStart(6, '0')}` }}
                        />
                        <span
                          className="h-6 w-6 rounded border border-white/20"
                          style={{ backgroundColor: `#${o.pantsColor.toString(16).padStart(6, '0')}` }}
                        />
                        <span
                          className="h-6 w-6 rounded border border-white/20"
                          style={{ backgroundColor: `#${o.accentColor.toString(16).padStart(6, '0')}` }}
                        />
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-bold text-stone-100">{o.name}</h3>
                      <p className="text-xs text-stone-400">{o.hindiName}</p>
                    </div>
                    <button
                      onClick={() => onSelectOutfit(o.id)}
                      className={`mt-4 w-full cursor-pointer rounded-lg px-3 py-2 text-xs font-bold ${
                        wearing
                          ? 'bg-emerald-600 text-white'
                          : unlocked
                            ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                            : 'border border-amber-500/35 bg-stone-800 text-amber-300 hover:bg-stone-700'
                      }`}
                    >
                      {wearing ? 'Equipped' : unlocked ? 'Wear Outfit' : `Buy · ₹${o.cost.toLocaleString('en-IN')}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'settings' && (
            <div className="grid max-w-2xl gap-5">
              <div>
                <label className="text-xs font-semibold text-stone-300">Graphics Quality</label>
                <div className="mt-2 flex gap-2">
                  {(['low', 'medium', 'high'] as const).map((q) => (
                    <button
                      key={q}
                      onClick={() => onUpdateSettings({ quality: q })}
                      className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold capitalize ${
                        settings.quality === q ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-stone-300">
                  <span>Time of Day</span>
                  <span className="font-mono-num text-amber-400">{Math.floor(hud.timeOfDay)}:00</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={23.9}
                  step={0.1}
                  value={hud.timeOfDay}
                  onChange={(e) => onSetTime(Number(e.target.value))}
                  className="mt-2 w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-300">Weather</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(['clear', 'golden', 'monsoon', 'mist'] as WeatherMode[]).map((w) => (
                    <button
                      key={w}
                      onClick={() => onSetWeather(w)}
                      className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold capitalize ${
                        hud.weather === w ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-stone-300">
                  <span>Traffic Density</span>
                  <span className="font-mono-num text-amber-400">{Math.round(settings.trafficDensity * 100)}%</span>
                </label>
                <input
                  type="range"
                  min={0.3}
                  max={1}
                  step={0.05}
                  value={settings.trafficDensity}
                  onChange={(e) => onUpdateSettings({ trafficDensity: Number(e.target.value) })}
                  className="mt-2 w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-300">Mobile Touch Controls</label>
                <div className="mt-2 flex gap-2">
                  {(['auto', 'always', 'never'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => onUpdateSettings({ showMobileControls: m })}
                      className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold capitalize ${
                        settings.showMobileControls === m ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <button
                  onClick={onResetSave}
                  className="cursor-pointer rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-900/60"
                >
                  Reset Saved Progress
                </button>
              </div>

              <div className="border-t border-white/10 pt-4">
                <h3 className="text-xs font-semibold text-stone-300">Credits</h3>
                <p
                  className="mt-1.5 font-display text-sm font-semibold tracking-[0.14em] text-amber-300"
                  style={{ textShadow: '0 0 10px rgba(245, 158, 11, 0.35)' }}
                >
                  Made by Akash Kumar
                </p>
                <p className="mt-0.5 text-xs text-stone-400">
                  © 2026 Akash Kumar · GTA Chitrakoot
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
