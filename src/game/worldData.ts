import { LandmarkDef, MissionDef, VehicleType } from './types';

// World extent: 1800m x 1800m centered at (0, 0), terrain extends smoothly to +/- 1150m
export const WORLD_HALF = 860;
export const TERRAIN_SIZE = 2300;
export const RIVER_LEVEL = -1.6;

/**
 * Real-world coordinates verified for Chitrakoot Dham Karwi, UP (and bordering MP sites):
 * Reference Origin: 25.175° N, 80.875° E
 * Projection maps actual bearings faithfully:
 *   +X = East, -X = West, -Z = North, +Z = South
 * Subtle non-linear scale keeps Karwi Station/Market dense & connected to Ram Ghat/Sitapur
 * while extending all the way out to Sati Anusuya, Gupt Godavari, Hanuman Dhara & Ganesh Bagh.
 */
export const LANDMARKS: LandmarkDef[] = [
  {
    id: 'karwi_station',
    name: 'Chitrakoot Dham Karwi Station',
    hindiName: 'चित्रकूट धाम कर्वी रेलवे स्टेशन',
    category: 'transit',
    lat: 25.2175,
    lon: 80.9226,
    x: 420,
    z: -420,
    description: 'Historic North Central Railway junction serving pilgrims arriving in Chitrakoot Dham.',
    radius: 56,
    color: '#f59e0b',
  },
  {
    id: 'karwi_bus_stand',
    name: 'Karwi Bus Stand',
    hindiName: 'कर्वी बस अड्डा',
    category: 'transit',
    lat: 25.2141,
    lon: 80.9166,
    x: 335,
    z: -330,
    description: 'UP Roadways bus depot linking Karwi with Banda, Prayagraj, Satna, and Jhansi.',
    radius: 44,
    color: '#eab308',
  },
  {
    id: 'karwi_market',
    name: 'Karwi Main Market',
    hindiName: 'कर्वी मुख्य बाज़ार',
    category: 'market',
    lat: 25.212,
    lon: 80.91,
    x: 245,
    z: -280,
    description: 'Bustling Traffic Chauraha bazaar filled with mithai shops, chai stalls, and autos.',
    radius: 64,
    color: '#f97316',
  },
  {
    id: 'police_station',
    name: 'Kotwali Karwi Police Station',
    hindiName: 'कोतवाली कर्वी थाना',
    category: 'civic',
    lat: 25.2105,
    lon: 80.905,
    x: 155,
    z: -295,
    description: 'District police headquarters overlooking the Karwi-Sitapur main highway.',
    radius: 36,
    color: '#3b82f6',
  },
  {
    id: 'hospital',
    name: 'Chitrakoot District Hospital',
    hindiName: 'जिला अस्पताल चित्रकूट',
    category: 'civic',
    lat: 25.206,
    lon: 80.896,
    x: 90,
    z: -210,
    description: 'Primary government hospital serving Karwi and surrounding villages.',
    radius: 38,
    color: '#ef4444',
  },
  {
    id: 'petrol_pump',
    name: 'IndianOil Highway Pump',
    hindiName: 'पेट्रोल पंप कर्वी',
    category: 'civic',
    lat: 25.199,
    lon: 80.886,
    x: 135,
    z: -135,
    description: 'Busy fuel station on NH-35 between Karwi and Sitapur.',
    radius: 26,
    color: '#f97316',
  },
  {
    id: 'school_college',
    name: 'Chitrakoot Inter College',
    hindiName: 'चित्रकूट इंटर कॉलेज',
    category: 'civic',
    lat: 25.201,
    lon: 80.911,
    x: 295,
    z: -185,
    description: 'Local school and degree college campus with open playground.',
    radius: 42,
    color: '#6366f1',
  },
  {
    id: 'sitapur',
    name: 'Sitapur Town',
    hindiName: 'सीतापुर नगर',
    category: 'market',
    lat: 25.184,
    lon: 80.865,
    x: -10,
    z: -120,
    description: 'Pilgrim town east of the Mandakini bridge, known for dharamshalas and peda sweets.',
    radius: 58,
    color: '#fb923c',
  },
  {
    id: 'ram_ghat',
    name: 'Ram Ghat',
    hindiName: 'राम घाट',
    category: 'ghat',
    lat: 25.1745,
    lon: 80.8442,
    x: -125,
    z: -5,
    description: 'Sacred sandstone ghat on the Mandakini River famed for the glowing evening Aarti.',
    radius: 52,
    color: '#f59e0b',
  },
  {
    id: 'kamadgiri',
    name: 'Kamadgiri Parikrama',
    hindiName: 'कामदगिरि परिक्रमा',
    category: 'temple',
    lat: 25.168,
    lon: 80.852,
    x: -315,
    z: 80,
    description: 'Revered forested sacred hill encircled by the famed 5 km Parikrama walkway.',
    radius: 108,
    color: '#ea580c',
  },
  {
    id: 'bharat_milap',
    name: 'Bharat Milap Temple',
    hindiName: 'भरत मिलाप मंदिर',
    category: 'temple',
    lat: 25.166,
    lon: 80.847,
    x: -232,
    z: 145,
    description: 'Carved sandstone shrine on the Parikrama path marking the reunion of Rama and Bharat.',
    radius: 36,
    color: '#f59e0b',
  },
  {
    id: 'hanuman_dhara',
    name: 'Hanuman Dhara',
    hindiName: 'हनुमान धारा',
    category: 'temple',
    lat: 25.1585,
    lon: 80.87,
    x: 225,
    z: 240,
    description: 'Hilltop temple shrine reached by a steep Vindhyachal staircase with a natural spring.',
    radius: 62,
    color: '#dc2626',
  },
  {
    id: 'ganesh_bagh',
    name: 'Ganesh Bagh',
    hindiName: 'गणेश बाग',
    category: 'heritage',
    lat: 25.1955,
    lon: 80.9183,
    x: 410,
    z: -45,
    description: '19th-century Maratha Peshwa palace complex with carved temple and deep baoli stepwell.',
    radius: 54,
    color: '#ec4899',
  },
  {
    id: 'janaki_kund',
    name: 'Janaki Kund',
    hindiName: 'जानकी कुंड',
    category: 'ghat',
    lat: 25.164,
    lon: 80.858,
    x: -85,
    z: 225,
    description: 'Serene stepped pool along the Mandakini River with gleaming riverside pavilions.',
    radius: 42,
    color: '#14b8a6',
  },
  {
    id: 'sphatik_shila',
    name: 'Sphatik Shila',
    hindiName: 'स्फटिक शिला',
    category: 'nature',
    lat: 25.152,
    lon: 80.856,
    x: -115,
    z: 385,
    description: 'Luminous crystal-quartz boulder outcrop nestled along the peaceful upper Mandakini.',
    radius: 42,
    color: '#06b6d4',
  },
  {
    id: 'gupt_godavari',
    name: 'Gupt Godavari',
    hindiName: 'गुप्त गोदावरी',
    category: 'nature',
    lat: 25.1461,
    lon: 80.8568,
    x: -360,
    z: 450,
    description: 'Ancient twin limestone caves tucked beneath the forested Vindhya hills.',
    radius: 56,
    color: '#0ea5e9',
  },
  {
    id: 'sati_anusuya',
    name: 'Sati Anusuya Ashram',
    hindiName: 'सती अनुसूया आश्रम',
    category: 'temple',
    lat: 25.11,
    lon: 80.825,
    x: -200,
    z: 615,
    description: 'Quiet forest hermitage south along the Mandakini framed by dense banyan groves.',
    radius: 54,
    color: '#10b981',
  },
  {
    id: 'village_bedi_pulia',
    name: 'Bedi Pulia Crossing',
    hindiName: 'बेड़ी पुलिया',
    category: 'village',
    lat: 25.188,
    lon: 80.889,
    x: 115,
    z: -45,
    description: 'Major Chitrakoot highway crossroads connecting Karwi, Sitapur, and Hanuman Dhara.',
    radius: 36,
    color: '#a8a29e',
  },
  {
    id: 'village_pahadi',
    name: 'Pahadi Village',
    hindiName: 'पहाड़ी ग्राम',
    category: 'village',
    lat: 25.174,
    lon: 80.922,
    x: 470,
    z: 190,
    description: 'Rural Bundelkhand farming village surrounded by golden mustard fields and kachha lanes.',
    radius: 52,
    color: '#84cc16',
  },
];

export const LANDMARK_MAP: Record<string, LandmarkDef> = Object.fromEntries(
  LANDMARKS.map((l) => [l.id, l]),
);

// Mandakini River centerline points (flows South -> North past Sati Anusuya, Sphatik Shila, Janaki Kund, Ram Ghat, Sitapur, out NE)
export const RIVER_POINTS: Array<[number, number]> = [
  [-240, 1050],
  [-210, 820],
  [-155, 620],
  [-120, 440],
  [-75, 290],
  [-40, 150],
  [-72, 10],
  [-62, -140],
  [-18, -320],
  [28, -540],
  [120, -780],
  [210, -1080],
];

export function riverCenterAndWidthAtZ(z: number): { x: number; halfWidth: number } {
  // Piecewise linear interpolation along RIVER_POINTS sorted descending by z
  let x = -60;
  for (let i = 0; i < RIVER_POINTS.length - 1; i++) {
    const [x0, z0] = RIVER_POINTS[i];
    const [x1, z1] = RIVER_POINTS[i + 1];
    if (z <= z0 && z >= z1) {
      const t = (z0 - z) / (z0 - z1);
      // smoothstep-blend slightly for organic bend feel
      const st = t * t * (3 - 2 * t);
      x = x0 + (x1 - x0) * st;
      break;
    }
  }
  if (z > RIVER_POINTS[0][1]) x = RIVER_POINTS[0][0];
  if (z < RIVER_POINTS[RIVER_POINTS.length - 1][1]) x = RIVER_POINTS[RIVER_POINTS.length - 1][0];

  // Wider around Ram Ghat (-35..35) and Janaki Kund (200..255)
  const ghatWiden = 10 * Math.exp(-Math.pow((z + 5) / 55, 2));
  const kundWiden = 9 * Math.exp(-Math.pow((z - 225) / 48, 2));
  const southNarrow = z > 450 ? -5 : 0;
  return { x, halfWidth: 22 + ghatWiden + kundWiden + southNarrow };
}

export function isPointInRiver(x: number, z: number, padding = 0): boolean {
  const { x: rx, halfWidth } = riverCenterAndWidthAtZ(z);
  return Math.abs(x - rx) < halfWidth + padding;
}

// Road segments: each segment has start [x,z], end [x,z], width, and label
export interface RoadSegment {
  id: string;
  a: [number, number];
  b: [number, number];
  width: number;
  kind: 'highway' | 'city' | 'parikrama' | 'village';
  name?: string;
}

export const ROAD_SEGMENTS: RoadSegment[] = [
  // NH-35 Karwi Railway Station -> Bus Stand -> Market -> Bedi Pulia -> Sitapur
  { id: 'nh_station_bus', a: [420, -375], b: [335, -330], width: 15, kind: 'highway', name: 'Station Road' },
  { id: 'nh_bus_market', a: [335, -330], b: [245, -280], width: 15, kind: 'highway', name: 'Karwi Highway' },
  { id: 'nh_market_police', a: [245, -280], b: [155, -295], width: 13, kind: 'city', name: 'Kotwali Road' },
  { id: 'nh_police_hosp', a: [155, -295], b: [90, -210], width: 13, kind: 'city', name: 'Hospital Road' },
  { id: 'nh_market_petrol', a: [245, -280], b: [135, -135], width: 14, kind: 'highway', name: 'NH-35 Karwi' },
  { id: 'nh_petrol_bedi', a: [135, -135], b: [115, -45], width: 15, kind: 'highway', name: 'NH-35' },
  { id: 'nh_hosp_sitapur', a: [90, -210], b: [25, -140], width: 13, kind: 'city', name: 'Sitapur Link' },
  { id: 'nh_petrol_sitapur', a: [135, -135], b: [25, -140], width: 13, kind: 'city' },
  { id: 'nh_bedi_sitapur', a: [115, -45], b: [-10, -120], width: 14, kind: 'city', name: 'Sitapur Road' },

  // Karwi Bypass / East Ring (Station -> College -> Ganesh Bagh -> Pahadi -> Hanuman Dhara)
  { id: 'east_stat_college', a: [420, -375], b: [365, -210], width: 12, kind: 'city' },
  { id: 'east_market_college', a: [245, -280], b: [295, -185], width: 12, kind: 'city' },
  { id: 'east_college_ganesh', a: [365, -210], b: [410, -105], width: 12, kind: 'city', name: 'Ganesh Bagh Road' },
  { id: 'east_bedi_ganesh', a: [115, -45], b: [410, -105], width: 13, kind: 'city', name: 'Ganesh Bagh Marg' },
  { id: 'east_ganesh_pahadi', a: [410, -105], b: [470, 190], width: 11, kind: 'village', name: 'Pahadi Road' },
  { id: 'east_pahadi_hanuman', a: [470, 190], b: [225, 195], width: 11, kind: 'village' },

  // Main Ram Ghat Bridge crossing Mandakini (Bedi Pulia -> Bridge -> Ram Ghat Plaza)
  { id: 'bridge_east', a: [115, -45], b: [-15, -10], width: 14, kind: 'highway', name: 'Mandakini Bridge' },
  { id: 'bridge_span', a: [-15, -10], b: [-125, -5], width: 13, kind: 'highway', name: 'Ram Ghat Bridge' },

  // Sitapur North Bridge crossing
  { id: 'sitapur_bridge', a: [25, -140], b: [-110, -140], width: 12, kind: 'city', name: 'Sitapur Bridge' },
  { id: 'sitapur_west_ramghat', a: [-110, -140], b: [-125, -5], width: 12, kind: 'city', name: 'Parikrama Approach' },

  // Hanuman Dhara highway from Bedi Pulia
  { id: 'bedi_hanuman_1', a: [115, -45], b: [140, 120], width: 14, kind: 'highway', name: 'Hanuman Dhara Marg' },
  { id: 'bedi_hanuman_2', a: [140, 120], b: [225, 195], width: 13, kind: 'highway', name: 'Hanuman Dhara Marg' },

  // South bridge near Janaki Kund connecting east & west banks
  { id: 'janaki_bridge_e', a: [140, 120], b: [20, 215], width: 12, kind: 'city' },
  { id: 'janaki_bridge_span', a: [20, 215], b: [-105, 225], width: 12, kind: 'city', name: 'Janaki Kund Bridge' },

  // Kamadgiri Parikrama Ring Road (scenic circular pilgrimage path around [-315, 80])
  { id: 'par_1', a: [-125, -5], b: [-230, -20], width: 10, kind: 'parikrama', name: 'Parikrama Marg' },
  { id: 'par_2', a: [-230, -20], b: [-315, -45], width: 10, kind: 'parikrama' },
  { id: 'par_3', a: [-315, -45], b: [-420, 15], width: 10, kind: 'parikrama' },
  { id: 'par_4', a: [-420, 15], b: [-440, 120], width: 10, kind: 'parikrama' },
  { id: 'par_5', a: [-440, 120], b: [-360, 200], width: 10, kind: 'parikrama' },
  { id: 'par_6', a: [-360, 200], b: [-232, 165], width: 10, kind: 'parikrama', name: 'Bharat Milap Marg' },
  { id: 'par_7', a: [-232, 165], b: [-185, 80], width: 10, kind: 'parikrama' },
  { id: 'par_8', a: [-185, 80], b: [-125, -5], width: 10, kind: 'parikrama' },

  // Upper Mandakini / Janaki Kund / Sphatik Shila / Gupt Godavari / Sati Anusuya
  { id: 'bharat_janaki', a: [-232, 165], b: [-105, 225], width: 11, kind: 'city' },
  { id: 'janaki_sphatik', a: [-105, 225], b: [-135, 380], width: 11, kind: 'city', name: 'Sphatik Shila Road' },
  { id: 'sphatik_sati', a: [-135, 380], b: [-200, 560], width: 10, kind: 'village', name: 'Anusuya Forest Road' },
  { id: 'par_gupt_1', a: [-360, 200], b: [-375, 330], width: 12, kind: 'highway', name: 'Gupt Godavari Marg' },
  { id: 'par_gupt_2', a: [-375, 330], b: [-360, 415], width: 12, kind: 'highway' },
  { id: 'gupt_sphatik', a: [-360, 415], b: [-135, 380], width: 11, kind: 'village' },
  { id: 'gupt_sati', a: [-360, 415], b: [-200, 560], width: 10, kind: 'village' },

  // Outer highway extensions disappearing into horizon fog
  { id: 'ext_north', a: [420, -375], b: [620, -680], width: 15, kind: 'highway' },
  { id: 'ext_west', a: [-315, -45], b: [-760, -140], width: 13, kind: 'highway' },
  { id: 'ext_east', a: [410, -105], b: [790, -160], width: 12, kind: 'highway' },
];

// Bridge spans where road stays elevated above water
export interface BridgeDef {
  a: [number, number];
  b: [number, number];
  width: number;
  deckY: number;
}

export const BRIDGES: BridgeDef[] = [
  { a: [-15, -10], b: [-125, -5], width: 13.5, deckY: 1.85 },
  { a: [25, -140], b: [-110, -140], width: 12.5, deckY: 1.8 },
  { a: [20, 215], b: [-105, 225], width: 12.5, deckY: 1.75 },
];

export function distanceToSegmentSq(px: number, pz: number, ax: number, az: number, bx: number, bz: number): { distSq: number; t: number } {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-5) {
    return { distSq: (px - ax) * (px - ax) + (pz - az) * (pz - az), t: 0 };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
  const cx = ax + dx * t;
  const cz = az + dz * t;
  return { distSq: (px - cx) * (px - cx) + (pz - cz) * (pz - cz), t };
}

export function isOnBridge(x: number, z: number): number | null {
  for (let i = 0; i < BRIDGES.length; i++) {
    const br = BRIDGES[i];
    const { distSq } = distanceToSegmentSq(x, z, br.a[0], br.a[1], br.b[0], br.b[1]);
    if (distSq <= (br.width * 0.56) * (br.width * 0.56)) {
      return br.deckY;
    }
  }
  return null;
}

export function isOnRoad(x: number, z: number, extraMargin = 0): boolean {
  for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
    const seg = ROAD_SEGMENTS[i];
    const half = seg.width * 0.5 + extraMargin;
    const { distSq } = distanceToSegmentSq(x, z, seg.a[0], seg.a[1], seg.b[0], seg.b[1]);
    if (distSq <= half * half) return true;
  }
  return false;
}

/**
 * Deterministic terrain elevation function used by terrain mesh, road draping,
 * landmarks, vehicles, player, and collision system so NOTHING floats or sinks.
 */
export function groundHeightAt(x: number, z: number, ignoreBridges = false): number {
  if (!ignoreBridges) {
    const bridgeY = isOnBridge(x, z);
    if (bridgeY !== null) return bridgeY;
  }

  // Base subtle Bundelkhand rolling plain
  let h =
    Math.sin(x * 0.0055) * Math.cos(z * 0.005) * 1.1 +
    Math.sin(x * 0.013 + z * 0.011) * 0.45;

  // Flatten main town zones (Karwi, Sitapur, Ram Ghat Plaza, Ganesh Bagh)
  const townFlats: Array<[number, number, number]> = [
    [290, -310, 175], // Karwi town + station + bus + market
    [130, -140, 120], // Hospital / Petrol / Bedi Pulia
    [-10, -120, 72], // Sitapur
    [-145, -10, 58], // Ram Ghat plaza
    [410, -45, 72], // Ganesh Bagh
    [470, 190, 62], // Pahadi village
    [-200, 585, 58], // Sati Anusuya clearing
  ];
  for (let i = 0; i < townFlats.length; i++) {
    const [tx, tz, tr] = townFlats[i];
    const d = Math.hypot(x - tx, z - tz);
    if (d < tr) {
      const f = Math.max(0, 1 - d / tr);
      const smooth = f * f * (3 - 2 * f);
      h *= 1 - smooth * 0.92;
    }
  }

  // Sacred Kamadgiri Hill centered at (-315, 80) — steep forested dome inside Parikrama ring
  {
    const d = Math.hypot(x + 315, z - 80);
    if (d < 105) {
      const t = Math.max(0, 1 - d / 105);
      h += Math.pow(t, 1.35) * 38;
      // subtle rocky ridge texture
      h += Math.sin(x * 0.07) * Math.cos(z * 0.06) * t * 2.2;
    }
  }

  // Hanuman Dhara Vindhyachal ridge centered at (235, 295) — iconic staircase climb!
  {
    const dx = (x - 235) / 115;
    const dz = (z - 295) / 92;
    const d = Math.hypot(dx, dz);
    if (d < 1.0) {
      const t = 1 - d;
      h += Math.pow(t, 1.25) * 44;
    }
  }

  // Gupt Godavari twin sandstone hill at (-370, 485)
  {
    const d = Math.hypot((x + 370) / 88, (z - 485) / 72);
    if (d < 1.0) {
      const t = 1 - d;
      h += Math.pow(t, 1.3) * 32;
    }
  }

  // Natural distant Vindhyachal perimeter hills framing the entire horizon (prevents floating edge!)
  const distFromCenter = Math.hypot(x, z);
  if (distFromCenter > 730) {
    const rim = Math.min(1, (distFromCenter - 730) / 280);
    const ridgeNoise =
      0.55 +
      0.45 * Math.sin(Math.atan2(z, x) * 9.0 + 0.6) +
      0.25 * Math.cos(Math.atan2(z, x) * 17.0 - 0.3);
    h += rim * rim * 68 * Math.max(0.25, ridgeNoise);
  }

  // Slight flatten along road corridors so roads sit cleanly with minimal bank clipping
  for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
    const seg = ROAD_SEGMENTS[i];
    const half = seg.width * 0.5 + 8;
    const { distSq } = distanceToSegmentSq(x, z, seg.a[0], seg.a[1], seg.b[0], seg.b[1]);
    if (distSq < half * half) {
      const dist = Math.sqrt(distSq);
      const t = Math.max(0, 1 - dist / half);
      // Keep roads gentle; only flatten hill shoulders outside steep ridges
      if (h < 9) h = h * (1 - t * 0.85) + 0.08 * t;
    }
  }

  // Carve Mandakini River channel last so water always flows cleanly at RIVER_LEVEL
  const { x: rx, halfWidth } = riverCenterAndWidthAtZ(z);
  const rd = Math.abs(x - rx);
  if (rd < halfWidth + 14) {
    if (rd < halfWidth - 2) {
      const bedT = Math.min(1, (halfWidth - rd) / halfWidth);
      const riverBed = RIVER_LEVEL - 1.2 - bedT * 2.1;
      h = Math.min(h, riverBed);
    } else {
      const bankT = (rd - (halfWidth - 2)) / 16;
      const smoothBank = bankT * bankT * (3 - 2 * bankT);
      h = (RIVER_LEVEL - 0.7) * (1 - smoothBank) + h * smoothBank;
    }
  }

  return h;
}

export function nearestLandmark(x: number, z: number): LandmarkDef {
  let best = LANDMARKS[0];
  let bestScore = Infinity;
  for (let i = 0; i < LANDMARKS.length; i++) {
    const lm = LANDMARKS[i];
    const d = Math.hypot(x - lm.x, z - lm.z) - lm.radius * 0.45;
    if (d < bestScore) {
      bestScore = d;
      best = lm;
    }
  }
  return best;
}

// Closed AI Traffic loops following real Chitrakoot road geometry
export const TRAFFIC_LOOPS: Array<Array<[number, number]>> = [
  // Main Karwi - Sitapur - Hanuman Dhara Loop
  [
    [420, -375],
    [335, -330],
    [245, -280],
    [135, -135],
    [115, -45],
    [140, 120],
    [225, 195],
    [470, 190],
    [410, -105],
    [365, -210],
  ],
  // Sitapur - Ram Ghat - Parikrama - Janaki Kund Loop
  [
    [115, -45],
    [-15, -10],
    [-125, -5],
    [-230, -20],
    [-315, -45],
    [-420, 15],
    [-440, 120],
    [-360, 200],
    [-232, 165],
    [-105, 225],
    [20, 215],
    [140, 120],
  ],
  // Karwi Town Market Circle
  [
    [245, -280],
    [155, -295],
    [90, -210],
    [25, -140],
    [135, -135],
    [295, -185],
  ],
];

// Parked vehicles spawned across the city
export interface ParkedSpawn {
  type: VehicleType;
  x: number;
  z: number;
  yaw: number;
  color?: number;
}

export const INITIAL_PARKED_VEHICLES: ParkedSpawn[] = [
  // Right by player start near Karwi Station forecourt
  { type: 'royal_enfield', x: 392, z: -372, yaw: -2.2 },
  { type: 'auto', x: 405, z: -362, yaw: -2.0 },
  { type: 'e_rickshaw', x: 382, z: -366, yaw: -1.6 },
  { type: 'scorpio', x: 416, z: -395, yaw: -2.4, color: 0x16181c },
  // Karwi Bus Stand
  { type: 'bus', x: 332, z: -306, yaw: 0.5 },
  { type: 'bus', x: 318, z: -314, yaw: 0.5, color: 0x1d4ed8 },
  { type: 'auto', x: 350, z: -320, yaw: 2.3 },
  // Karwi Main Market
  { type: 'thar', x: 262, z: -262, yaw: -1.1, color: 0x991b1b },
  { type: 'sedan', x: 230, z: -292, yaw: 0.25 },
  { type: 'sports_bike', x: 256, z: -296, yaw: -0.5 },
  { type: 'truck', x: 222, z: -255, yaw: 1.9, color: 0xb91c1c },
  // Police Station (Kotwali)
  { type: 'police', x: 162, z: -275, yaw: 0.1 },
  { type: 'police', x: 146, z: -276, yaw: 0.1 },
  // Hospital & Petrol Pump
  { type: 'bolero', x: 96, z: -190, yaw: 1.2 },
  { type: 'truck', x: 152, z: -130, yaw: 0.3, color: 0xd97706 },
  { type: 'sedan', x: 124, z: -152, yaw: -0.4, color: 0x334155 },
  // Sitapur & Ram Ghat
  { type: 'auto', x: 4, z: -102, yaw: -2.5 },
  { type: 'e_rickshaw', x: -132, z: 22, yaw: 1.4 },
  { type: 'royal_enfield', x: -145, z: -18, yaw: 0.8 },
  { type: 'bolero', x: -115, z: -34, yaw: 2.2 },
  // Kamadgiri / Bharat Milap
  { type: 'e_rickshaw', x: -215, z: 168, yaw: -0.8 },
  { type: 'auto', x: -308, z: -56, yaw: 1.2 },
  // Hanuman Dhara base
  { type: 'thar', x: 215, z: 185, yaw: 0.4, color: 0x1e293b },
  { type: 'sports_bike', x: 242, z: 188, yaw: -0.2, color: 0x2563eb },
  // Ganesh Bagh
  { type: 'scorpio', x: 392, z: -78, yaw: 1.6, color: 0xe5e7eb },
  // Janaki Kund / Sphatik Shila / Gupt Godavari / Sati Anusuya
  { type: 'bolero', x: -92, z: 212, yaw: -1.4 },
  { type: 'royal_enfield', x: -125, z: 372, yaw: 0.9 },
  { type: 'scorpio', x: -348, z: 408, yaw: -0.5 },
  { type: 'sedan', x: -188, z: 562, yaw: 0.2 },
  // Pahadi Village
  { type: 'truck', x: 458, z: 175, yaw: 2.7, color: 0x0f766e },
  { type: 'bolero', x: 482, z: 204, yaw: -1.8 },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'welcome_karwi',
    title: 'Welcome to Chitrakoot',
    hindiTitle: 'चित्रकूट आगमन',
    category: 'story',
    description: 'Pick up a Royal Enfield at Karwi Station and ride through Karwi Main Market to Ram Ghat.',
    rewardMoney: 2500,
    steps: [
      { id: 'w1', label: 'Head to Karwi Main Market', landmarkId: 'karwi_market', x: 245, z: -280, radius: 28, type: 'reach' },
      { id: 'w2', label: 'Cross the Mandakini Bridge to Ram Ghat', landmarkId: 'ram_ghat', x: -125, z: -5, radius: 30, type: 'reach' },
    ],
  },
  {
    id: 'market_express',
    title: 'Karwi Mithai Delivery',
    hindiTitle: 'मिठाई डिलीवरी',
    category: 'delivery',
    description: 'Deliver fresh peda boxes from Sitapur across the highway to Karwi Bus Stand and Inter College.',
    rewardMoney: 3200,
    steps: [
      { id: 'm1', label: 'Collect parcel at Sitapur Town', landmarkId: 'sitapur', x: -10, z: -120, radius: 26, type: 'reach' },
      { id: 'm2', label: 'Drop at Karwi Bus Stand', landmarkId: 'karwi_bus_stand', x: 335, z: -330, radius: 26, type: 'vehicle_reach' },
      { id: 'm3', label: 'Final drop at Chitrakoot Inter College', landmarkId: 'school_college', x: 295, z: -185, radius: 28, type: 'vehicle_reach' },
    ],
  },
  {
    id: 'kamadgiri_helper',
    title: 'Parikrama Pilgrim Guide',
    hindiTitle: 'परिक्रमा सेवा',
    category: 'help',
    description: 'Escort elders along the sacred Kamadgiri Parikrama past Bharat Milap to Janaki Kund.',
    rewardMoney: 4000,
    unlockVehicle: 'sports_bike',
    steps: [
      { id: 'k1', label: 'Check in at Kamadgiri North Gate', landmarkId: 'kamadgiri', x: -315, z: -45, radius: 26, type: 'reach' },
      { id: 'k2', label: 'Visit Bharat Milap Temple', landmarkId: 'bharat_milap', x: -232, z: 165, radius: 26, type: 'reach' },
      { id: 'k3', label: 'Finish at Janaki Kund', landmarkId: 'janaki_kund', x: -105, z: 225, radius: 28, type: 'reach' },
    ],
  },
  {
    id: 'hanuman_ridge',
    title: 'Hanuman Dhara Ascent',
    hindiTitle: 'हनुमान धारा यात्रा',
    category: 'explore',
    description: 'Drive from Bedi Pulia to the foot of Hanuman Dhara and climb to the sacred spring.',
    rewardMoney: 3800,
    steps: [
      { id: 'h1', label: 'Pass Bedi Pulia Crossing', landmarkId: 'village_bedi_pulia', x: 115, z: -45, radius: 26, type: 'reach' },
      { id: 'h2', label: 'Reach Hanuman Dhara Base', landmarkId: 'hanuman_dhara', x: 225, z: 195, radius: 28, type: 'reach' },
    ],
  },
  {
    id: 'kotwali_chase',
    title: 'Escape Karwi Police',
    hindiTitle: 'पुलिस से बचाव',
    category: 'action',
    description: 'You sparked a commotion near Kotwali Karwi! Shake the UP Police interceptors and hide near Ganesh Bagh.',
    rewardMoney: 6500,
    unlockVehicle: 'scorpio',
    startWanted: 2,
    steps: [
      { id: 'p1', label: 'Evade the UP Police pursuit', landmarkId: 'police_station', x: 155, z: -295, radius: 20, type: 'escape_police' },
      { id: 'p2', label: 'Lay low at Ganesh Bagh Stepwell', landmarkId: 'ganesh_bagh', x: 410, z: -75, radius: 30, type: 'reach' },
    ],
  },
  {
    id: 'ganesh_heritage',
    title: 'Peshwa Heritage Run',
    hindiTitle: 'गणेश बाग दौड़',
    category: 'delivery',
    description: 'Transport restoration supplies from Pahadi Village to Ganesh Bagh and back to Karwi Railway Station.',
    rewardMoney: 4800,
    unlockVehicle: 'thar',
    steps: [
      { id: 'g1', label: 'Pick up stone cargo at Pahadi Village', landmarkId: 'village_pahadi', x: 470, z: 190, radius: 28, type: 'reach' },
      { id: 'g2', label: 'Deliver to Ganesh Bagh', landmarkId: 'ganesh_bagh', x: 410, z: -75, radius: 28, type: 'vehicle_reach' },
      { id: 'g3', label: 'Return to Karwi Railway Station', landmarkId: 'karwi_station', x: 405, z: -375, radius: 30, type: 'vehicle_reach' },
    ],
  },
  {
    id: 'forest_caves',
    title: 'Forest Sanctuaries Tour',
    hindiTitle: 'वन दर्शन यात्रा',
    category: 'explore',
    description: 'Journey deep into the southern Vindhya forest visiting Sphatik Shila, Gupt Godavari, and Sati Anusuya Ashram.',
    rewardMoney: 7200,
    unlockVehicle: 'police',
    steps: [
      { id: 'f1', label: 'Visit Sphatik Shila', landmarkId: 'sphatik_shila', x: -135, z: 380, radius: 28, type: 'reach' },
      { id: 'f2', label: 'Explore Gupt Godavari Caves', landmarkId: 'gupt_godavari', x: -360, z: 415, radius: 30, type: 'reach' },
      { id: 'f3', label: 'Reach Sati Anusuya Ashram', landmarkId: 'sati_anusuya', x: -200, z: 560, radius: 32, type: 'reach' },
    ],
  },
];
