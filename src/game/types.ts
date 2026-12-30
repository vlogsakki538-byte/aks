export type VehicleType =
  | 'royal_enfield'
  | 'sports_bike'
  | 'sedan'
  | 'scorpio'
  | 'thar'
  | 'bolero'
  | 'auto'
  | 'e_rickshaw'
  | 'bus'
  | 'truck'
  | 'police';

export interface VehicleSpec {
  id: VehicleType;
  name: string;
  hindiName: string;
  category: 'bike' | 'car' | 'suv' | 'public' | 'heavy' | 'police';
  maxSpeedKmh: number;
  accel: number;
  brake: number;
  turnRate: number;
  length: number;
  width: number;
  height: number;
  mass: number;
  cost: number; // 0 = unlocked from start
  defaultColor: number;
  seatOffset: [number, number, number];
  isOpenAir: boolean;
}

export const VEHICLE_SPECS: Record<VehicleType, VehicleSpec> = {
  royal_enfield: {
    id: 'royal_enfield',
    name: 'Royal Enfield 350',
    hindiName: 'रॉयल एनफील्ड बुलेट',
    category: 'bike',
    maxSpeedKmh: 125,
    accel: 24,
    brake: 32,
    turnRate: 2.35,
    length: 2.2,
    width: 0.78,
    height: 1.25,
    mass: 195,
    cost: 0,
    defaultColor: 0x1a1a1c,
    seatOffset: [0, 0.85, -0.15],
    isOpenAir: true,
  },
  sports_bike: {
    id: 'sports_bike',
    name: 'Pulsar RS Sports',
    hindiName: 'स्पोर्ट्स बाइक',
    category: 'bike',
    maxSpeedKmh: 158,
    accel: 32,
    brake: 38,
    turnRate: 2.65,
    length: 2.1,
    width: 0.76,
    height: 1.18,
    mass: 165,
    cost: 6500,
    defaultColor: 0xd92626,
    seatOffset: [0, 0.84, -0.12],
    isOpenAir: true,
  },
  sedan: {
    id: 'sedan',
    name: 'Dzire City Sedan',
    hindiName: 'सिटी कार',
    category: 'car',
    maxSpeedKmh: 132,
    accel: 18,
    brake: 28,
    turnRate: 1.95,
    length: 4.1,
    width: 1.78,
    height: 1.48,
    mass: 1050,
    cost: 0,
    defaultColor: 0xe6e8ec,
    seatOffset: [-0.36, 0.65, 0.05],
    isOpenAir: false,
  },
  scorpio: {
    id: 'scorpio',
    name: 'Mahindra Scorpio',
    hindiName: 'स्कॉर्पियो-N',
    category: 'suv',
    maxSpeedKmh: 146,
    accel: 21,
    brake: 30,
    turnRate: 1.82,
    length: 4.65,
    width: 1.95,
    height: 1.88,
    mass: 1850,
    cost: 8000,
    defaultColor: 0x16181c,
    seatOffset: [-0.42, 0.92, 0.2],
    isOpenAir: false,
  },
  thar: {
    id: 'thar',
    name: 'Mahindra Thar 4x4',
    hindiName: 'थार 4x4',
    category: 'suv',
    maxSpeedKmh: 138,
    accel: 22,
    brake: 29,
    turnRate: 2.0,
    length: 4.05,
    width: 1.92,
    height: 1.86,
    mass: 1710,
    cost: 11000,
    defaultColor: 0x991b1b,
    seatOffset: [-0.4, 0.92, -0.05],
    isOpenAir: false,
  },
  bolero: {
    id: 'bolero',
    name: 'Mahindra Bolero',
    hindiName: 'बोलेरो',
    category: 'suv',
    maxSpeedKmh: 118,
    accel: 15,
    brake: 25,
    turnRate: 1.72,
    length: 4.45,
    width: 1.86,
    height: 1.86,
    mass: 1620,
    cost: 0,
    defaultColor: 0xf4f1ea,
    seatOffset: [-0.4, 0.9, 0.15],
    isOpenAir: false,
  },
  auto: {
    id: 'auto',
    name: 'CNG Auto Rickshaw',
    hindiName: 'ऑटो रिक्शा',
    category: 'public',
    maxSpeedKmh: 68,
    accel: 13,
    brake: 22,
    turnRate: 2.75,
    length: 2.75,
    width: 1.38,
    height: 1.75,
    mass: 410,
    cost: 0,
    defaultColor: 0x15803d,
    seatOffset: [0, 0.72, 0.45],
    isOpenAir: true,
  },
  e_rickshaw: {
    id: 'e_rickshaw',
    name: 'E-Rickshaw (Toto)',
    hindiName: 'ई-रिक्शा',
    category: 'public',
    maxSpeedKmh: 42,
    accel: 10,
    brake: 18,
    turnRate: 2.9,
    length: 2.85,
    width: 1.24,
    height: 1.82,
    mass: 320,
    cost: 0,
    defaultColor: 0x0369a1,
    seatOffset: [0, 0.78, 0.55],
    isOpenAir: true,
  },
  bus: {
    id: 'bus',
    name: 'UP Roadways Bus',
    hindiName: 'रोडवेज बस',
    category: 'heavy',
    maxSpeedKmh: 92,
    accel: 9.5,
    brake: 20,
    turnRate: 1.22,
    length: 9.6,
    width: 2.55,
    height: 3.15,
    mass: 8500,
    cost: 5000,
    defaultColor: 0xd97706,
    seatOffset: [-0.65, 1.35, 3.6],
    isOpenAir: false,
  },
  truck: {
    id: 'truck',
    name: 'Bharat Cargo Truck',
    hindiName: 'कार्गो ट्रक',
    category: 'heavy',
    maxSpeedKmh: 84,
    accel: 8.5,
    brake: 19,
    turnRate: 1.12,
    length: 8.6,
    width: 2.52,
    height: 3.45,
    mass: 9800,
    cost: 4500,
    defaultColor: 0xb91c1c,
    seatOffset: [-0.6, 1.48, 2.75],
    isOpenAir: false,
  },
  police: {
    id: 'police',
    name: 'UP Police Bolero',
    hindiName: 'उत्तर प्रदेश पुलिस',
    category: 'police',
    maxSpeedKmh: 142,
    accel: 21,
    brake: 31,
    turnRate: 1.95,
    length: 4.45,
    width: 1.86,
    height: 1.92,
    mass: 1700,
    cost: 15000,
    defaultColor: 0x1e3a8a,
    seatOffset: [-0.4, 0.9, 0.15],
    isOpenAir: false,
  },
};

export type OutfitId = 'saffron_kurta' | 'white_kurta' | 'street_jacket' | 'sport_track' | 'royal_vest';

export interface OutfitDef {
  id: OutfitId;
  name: string;
  hindiName: string;
  shirtColor: number;
  pantsColor: number;
  accentColor: number;
  shoeColor: number;
  skinColor: number;
  cost: number;
}

export const OUTFITS: OutfitDef[] = [
  {
    id: 'street_jacket',
    name: 'Karwi Street Rider',
    hindiName: 'स्ट्रीट राइडर',
    shirtColor: 0x262930,
    pantsColor: 0x1f3a5f,
    accentColor: 0xf59e0b,
    shoeColor: 0x221e1b,
    skinColor: 0xc28a5c,
    cost: 0,
  },
  {
    id: 'saffron_kurta',
    name: 'Saffron Dham Kurta',
    hindiName: 'भगवा कुर्ता पायजामा',
    shirtColor: 0xea580c,
    pantsColor: 0xf4eee1,
    accentColor: 0xfbbf24,
    shoeColor: 0x5c3618,
    skinColor: 0xc28a5c,
    cost: 0,
  },
  {
    id: 'white_kurta',
    name: 'Classic White Kurta',
    hindiName: 'सफेद कुर्ता',
    shirtColor: 0xf3f0e8,
    pantsColor: 0xe5dfd3,
    accentColor: 0xb91c1c,
    shoeColor: 0x452815,
    skinColor: 0xc28a5c,
    cost: 0,
  },
  {
    id: 'sport_track',
    name: 'Bundelkhand Tracksuit',
    hindiName: 'स्पोर्ट्स ट्रैकसूट',
    shirtColor: 0x0f766e,
    pantsColor: 0x1e293b,
    accentColor: 0xf8fafc,
    shoeColor: 0xf97316,
    skinColor: 0xc28a5c,
    cost: 1200,
  },
  {
    id: 'royal_vest',
    name: 'Festive Nehru Jacket',
    hindiName: 'नेहरू जैकेट',
    shirtColor: 0x7f1d1d,
    pantsColor: 0xede6d6,
    accentColor: 0xd97706,
    shoeColor: 0x3b2210,
    skinColor: 0xc28a5c,
    cost: 2500,
  },
];

export type WeatherMode = 'clear' | 'golden' | 'monsoon' | 'mist';
export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface GameSettings {
  quality: GraphicsQuality;
  weather: WeatherMode;
  trafficDensity: number; // 0.3 to 1.0
  muted: boolean;
  cameraSensitivity: number; // 0.4 to 1.8
  showMobileControls: 'auto' | 'always' | 'never';
  daySpeed: number; // 0 = paused, 1 = normal, 4 = fast
}

export interface LandmarkDef {
  id: string;
  name: string;
  hindiName: string;
  category: 'temple' | 'ghat' | 'transit' | 'market' | 'heritage' | 'nature' | 'civic' | 'village';
  lat: number;
  lon: number;
  x: number;
  z: number;
  description: string;
  radius: number;
  color: string;
}

export interface MissionStep {
  id: string;
  label: string;
  landmarkId: string;
  x: number;
  z: number;
  radius: number;
  type: 'reach' | 'vehicle_reach' | 'escape_police';
  hint?: string;
}

export interface MissionDef {
  id: string;
  title: string;
  hindiTitle: string;
  category: 'story' | 'delivery' | 'explore' | 'action' | 'help';
  description: string;
  rewardMoney: number;
  unlockVehicle?: VehicleType;
  startWanted?: number;
  steps: MissionStep[];
}

export interface ActionPrompt {
  key: string;
  label: string;
  sublabel?: string;
  action: 'enter_vehicle' | 'exit_vehicle' | 'sit' | 'stand' | 'pray' | 'refuel' | 'buy_chai';
}

export interface HudNotification {
  id: number;
  title: string;
  message: string;
  accent: 'amber' | 'emerald' | 'red' | 'sky';
}

export interface HudSnapshot {
  mode: 'title' | 'playing' | 'paused' | 'wasted';
  health: number;
  maxHealth: number;
  stamina: number;
  money: number;
  wantedLevel: number; // 0..4
  wantedTimer: number; // 0..1 escape progress
  locationName: string;
  locationHindi: string;
  timeOfDay: number; // 0..24
  weather: WeatherMode;
  inVehicle: boolean;
  vehicleName: string;
  vehicleHindi: string;
  vehicleType: VehicleType | null;
  speedKmh: number;
  gear: string;
  headlightsOn: boolean;
  isSitting: boolean;
  outfitId: OutfitId;
  unlockedVehicles: VehicleType[];
  unlockedOutfits: OutfitId[];
  completedMissions: string[];
  activeMission: {
    id: string;
    title: string;
    stepLabel: string;
    stepIndex: number;
    totalSteps: number;
    distanceM: number;
    category: MissionDef['category'];
  } | null;
  waypoint: { x: number; z: number; label: string } | null;
  prompt: ActionPrompt | null;
  notification: HudNotification | null;
  playerX: number;
  playerZ: number;
  playerHeading: number;
  discoveredLandmarks: string[];
  stats: {
    distanceKm: number;
    vehiclesDriven: number;
    missionsDone: number;
  };
  fps: number;
  hasSave: boolean;
}

export interface SaveData {
  money: number;
  outfitId: OutfitId;
  unlockedVehicles: VehicleType[];
  unlockedOutfits: OutfitId[];
  completedMissions: string[];
  discoveredLandmarks: string[];
  stats: {
    distanceKm: number;
    vehiclesDriven: number;
    missionsDone: number;
  };
  settings: GameSettings;
}
