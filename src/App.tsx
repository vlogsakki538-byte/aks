import { useCallback, useEffect, useRef, useState } from 'react';
import { ChitrakootEngine } from './game/engine';
import { GameSettings, HudSnapshot, OutfitId, VehicleType, WeatherMode } from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { MobileControls } from './components/MobileControls';
import { PauseMenu, PauseTab } from './components/PauseMenu';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  health: 100,
  maxHealth: 100,
  stamina: 100,
  money: 1500,
  wantedLevel: 0,
  wantedTimer: 0,
  locationName: 'Chitrakoot Dham Karwi Station',
  locationHindi: 'चित्रकूट धाम कर्वी रेलवे स्टेशन',
  timeOfDay: 8.4,
  weather: 'clear',
  inVehicle: false,
  vehicleName: '',
  vehicleHindi: '',
  vehicleType: null,
  speedKmh: 0,
  gear: 'N',
  headlightsOn: false,
  isSitting: false,
  outfitId: 'street_jacket',
  unlockedVehicles: ['royal_enfield', 'sedan', 'bolero', 'auto', 'e_rickshaw'],
  unlockedOutfits: ['street_jacket', 'saffron_kurta', 'white_kurta'],
  completedMissions: [],
  activeMission: null,
  waypoint: null,
  prompt: null,
  notification: null,
  playerX: 398,
  playerZ: -384,
  playerHeading: -2.35,
  discoveredLandmarks: ['karwi_station'],
  stats: { distanceKm: 0, vehiclesDriven: 0, missionsDone: 0 },
  fps: 60,
  hasSave: false,
};

const DEFAULT_SETTINGS: GameSettings = {
  quality: 'high',
  weather: 'clear',
  trafficDensity: 0.75,
  muted: false,
  cameraSensitivity: 1.0,
  showMobileControls: 'auto',
  daySpeed: 1,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ChitrakootEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [pauseTab, setPauseTab] = useState<PauseTab>('map');
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice(
      typeof window !== 'undefined' &&
        ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768),
    );
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const engine = new ChitrakootEngine(container, (snapshot) => {
        setHud(snapshot);
      });
      engineRef.current = engine;
      setSettings(engine.getSettings());
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Unable to initialize 3D WebGL renderer.');
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleAttachMinimap = useCallback((canvas: HTMLCanvasElement | null) => {
    engineRef.current?.attachMinimapCanvas(canvas);
  }, []);

  const handleUpdateSettings = useCallback((partial: Partial<GameSettings>) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.updateSettings(partial);
    setSettings(engine.getSettings());
  }, []);

  const handleToggleMute = useCallback(() => {
    handleUpdateSettings({ muted: !settings.muted });
  }, [handleUpdateSettings, settings.muted]);

  const handleOpenMapFromTitle = useCallback(() => {
    setPauseTab('map');
    engineRef.current?.startGame();
    engineRef.current?.togglePause();
  }, []);

  const showMobile =
    hud.mode === 'playing' &&
    (settings.showMobileControls === 'always' ||
      (settings.showMobileControls === 'auto' && isTouchDevice));

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e0c0a]">
      {/* Dedicated WebGL Mount Container — never re-rendered by HUD updates */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {webglError && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#12100d] p-6 text-center">
          <h1 className="font-display text-4xl font-bold text-amber-400">GTA CHITRAKOOT</h1>
          <p className="mt-3 max-w-md text-sm text-stone-300">
            WebGL 3D rendering is unavailable in this browser ({webglError}). Please enable hardware acceleration or try Chrome/Edge/Safari.
          </p>
        </div>
      )}

      {!webglError && hud.mode === 'title' && (
        <TitleScreen
          hasSave={hud.hasSave}
          onStart={() => engineRef.current?.startGame()}
          onOpenMap={handleOpenMapFromTitle}
        />
      )}

      {!webglError && (
        <GameHUD
          hud={hud}
          muted={settings.muted}
          onPause={() => {
            setPauseTab('map');
            engineRef.current?.togglePause();
          }}
          onToggleMute={handleToggleMute}
          onAttachMinimap={handleAttachMinimap}
          onActionPrimary={() => engineRef.current?.triggerPrimaryAction()}
          onActionSecondary={() => engineRef.current?.triggerSecondaryAction()}
          onToggleLights={() => engineRef.current?.toggleHeadlights()}
          onHorn={() => engineRef.current?.triggerHorn()}
          onRespawn={() => engineRef.current?.resumeGame()}
        />
      )}

      {!webglError && engineRef.current && (
        <MobileControls
          visible={showMobile}
          inVehicle={hud.inVehicle}
          mobileInput={engineRef.current.mobileInput}
          onEnterExit={() => engineRef.current?.triggerPrimaryAction()}
          onJump={() => engineRef.current?.triggerJump()}
          onInteract={() => engineRef.current?.triggerSecondaryAction()}
          onHorn={() => engineRef.current?.triggerHorn()}
        />
      )}

      {!webglError && hud.mode === 'paused' && (
        <PauseMenu
          hud={hud}
          settings={settings}
          initialTab={pauseTab}
          onResume={() => engineRef.current?.resumeGame()}
          onFastTravel={(id) => engineRef.current?.fastTravelToLandmark(id)}
          onSetWaypoint={(id) => engineRef.current?.setWaypointToLandmark(id)}
          onStartMission={(id) => engineRef.current?.startMission(id)}
          onSummonVehicle={(type: VehicleType) => engineRef.current?.summonVehicle(type)}
          onSelectOutfit={(id: OutfitId) => engineRef.current?.setOutfit(id)}
          onUpdateSettings={handleUpdateSettings}
          onSetTime={(h) => engineRef.current?.setTimeOfDay(h)}
          onSetWeather={(w: WeatherMode) => engineRef.current?.setWeather(w)}
          onResetSave={() => engineRef.current?.resetSave()}
        />
      )}
    </div>
  );
}
