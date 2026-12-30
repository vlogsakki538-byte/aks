import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ActionPrompt,
  GameSettings,
  HudNotification,
  HudSnapshot,
  MissionDef,
  OUTFITS,
  OutfitId,
  SaveData,
  VEHICLE_SPECS,
  VehicleType,
  WeatherMode,
} from './types';
import {
  INITIAL_PARKED_VEHICLES,
  LANDMARKS,
  LANDMARK_MAP,
  MISSIONS,
  RIVER_LEVEL,
  RIVER_POINTS,
  ROAD_SEGMENTS,
  TRAFFIC_LOOPS,
  WORLD_HALF,
  groundHeightAt,
  isOnBridge,
  nearestLandmark,
  riverCenterAndWidthAtZ,
} from './worldData';
import { ProceduralTexturePack, createProceduralTextures } from './textures';
import { GameAudio } from './audio';
import { CharacterRig, createCharacterRig } from './models/player';
import { VehicleRig, buildVehicleModel } from './models/vehicles';
import { EnvironmentBuild, buildEnvironment } from './models/environment';
import { ColliderBox, LandmarksBuild, buildLandmarks } from './models/landmarks';

const SAVE_KEY = 'gta_chitrakoot_save_v1';

// Pre-allocated math helpers to keep render loop GC-free
const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();

interface VehicleEntity {
  id: number;
  type: VehicleType;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number; // m/s signed
  steer: number;
  roll: number;
  pitch: number;
  wheelAngle: number;
  isAI: boolean;
  isPolice: boolean;
  loopIdx: number;
  wpIdx: number;
  parked: boolean;
  sirenPhase: number;
}

interface PedestrianEntity {
  rig: CharacterRig;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  originX: number;
  originZ: number;
  targetX: number;
  targetZ: number;
  roamRadius: number;
  phase: number;
}

export interface MobileInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1 (forward positive)
  throttle: number; // 0..1
  brake: number; // 0..1
  steer: number; // -1..1 (left -1, right +1)
  sprint: boolean;
  handbrake: boolean;
}

export class ChitrakootEngine {
  private container: HTMLElement;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private onHudUpdate: (snap: HudSnapshot) => void;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTexturePack;
  private env: EnvironmentBuild;
  private landmarks: LandmarksBuild;
  private audio = new GameAudio();

  private sunLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.FogExp2;
  private vehicleSpot: THREE.SpotLight;
  private vehicleSpotTarget: THREE.Object3D;

  private playerRig: CharacterRig;
  private vehicles: VehicleEntity[] = [];
  private pedestrians: PedestrianEntity[] = [];
  private colliders: ColliderBox[] = [];
  private nextVehId = 1;

  // Mission / GPS 3D beacon
  private beaconGroup: THREE.Group;
  private beaconRing: THREE.Mesh;

  // Monsoon rain particle field
  private rainPoints: THREE.Points;
  private rainVel: Float32Array;

  // Game state
  private mode: HudSnapshot['mode'] = 'title';
  private settings: GameSettings = {
    quality: 'high',
    weather: 'clear',
    trafficDensity: 0.75,
    muted: false,
    cameraSensitivity: 1.0,
    showMobileControls: 'auto',
    daySpeed: 1,
  };

  private money = 1500;
  private health = 100;
  private maxHealth = 100;
  private stamina = 100;
  private wantedLevel = 0;
  private wantedCooldown = 0;
  private timeOfDay = 8.4; // Warm golden morning light over Ram Ghat & Karwi
  private outfitId: OutfitId = 'street_jacket';
  private unlockedVehicles: VehicleType[] = ['royal_enfield', 'sedan', 'bolero', 'auto', 'e_rickshaw'];
  private unlockedOutfits: OutfitId[] = ['street_jacket', 'saffron_kurta', 'white_kurta'];
  private completedMissions: string[] = [];
  private discoveredLandmarks: string[] = ['karwi_station'];
  private activeMission: MissionDef | null = null;
  private missionStepIdx = 0;
  private waypoint: { x: number; z: number; label: string } | null = null;
  private stats = { distanceKm: 0, vehiclesDriven: 0, missionsDone: 0 };
  private hasSave = false;

  // Player kinematics
  private px = 398;
  private py = 0;
  private pz = -384;
  private pvy = 0;
  private pYaw = -2.35;
  private pSpeed = 0;
  private isGrounded = true;
  private isSitting = false;
  private currentVehicle: VehicleEntity | null = null;
  private headlightsOn = false;
  private currentPrompt: ActionPrompt | null = null;

  // Camera orbit state (camera sits at camYaw relative to target, so +PI puts it behind)
  private camYaw = -2.35 + Math.PI;
  private camPitch = 0.28;
  private camDist = 7.4;
  private currentFov = 58;
  private isPointerDown = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private cameraManualTimer = 0;

  // Input state
  private keys = new Set<string>();
  public mobileInput: MobileInputState = {
    moveX: 0,
    moveY: 0,
    throttle: 0,
    brake: 0,
    steer: 0,
    sprint: false,
    handbrake: false,
  };

  // Notifications
  private notification: HudNotification | null = null;
  private notifTimer = 0;
  private notifIdCounter = 1;

  // Loop timers
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;
  private hudAccum = 0;
  private minimapAccum = 0;
  private stepAccum = 0;
  private fpsSamples = 0;
  private fpsTimer = 0;
  private currentFps = 60;
  private trainPos = 0;

  constructor(container: HTMLElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.loadSave();

    // Detect software WebGL strictly by GPU renderer string (never UA)
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.settings.quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0xdccbb0, 0.00145);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0xdccbb0);

    // Zero-dependency studio IBL reflection map so metallic cars & chrome gleam realistically
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const w = Math.max(1, container.clientWidth || window.innerWidth);
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.35, 1750);

    // Balanced warm/cool outdoor daylight rig
    this.hemiLight = new THREE.HemisphereLight(0x9ac5f4, 0x8f6f4d, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    this.sunLight.position.set(160, 220, -120);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 650;
    const sd = 135;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.04;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Cool sky fill / rim light opposite the sun for crisp GTA-style silhouette separation (no shadow cost)
    this.fillLight = new THREE.DirectionalLight(0x88b4e6, 0.58);
    this.fillLight.position.set(-140, 110, 120);
    this.scene.add(this.fillLight);

    // Real dynamic headlight beam projected onto asphalt ahead of driven vehicle at dusk/night
    this.vehicleSpot = new THREE.SpotLight(0xfff1cc, 0, 58, Math.PI / 5.5, 0.55, 1.3);
    this.vehicleSpotTarget = new THREE.Object3D();
    this.scene.add(this.vehicleSpot);
    this.scene.add(this.vehicleSpotTarget);
    this.vehicleSpot.target = this.vehicleSpotTarget;

    // Build textures, world environment, landmarks
    this.textures = createProceduralTextures(this.renderer);
    this.env = buildEnvironment(this.scene, this.textures);
    this.landmarks = buildLandmarks(this.scene, this.textures);
    this.colliders = this.landmarks.colliders;

    // Player character positioned at Chitrakoot Dham Karwi Station forecourt with realistic face texture
    this.py = groundHeightAt(this.px, this.pz);
    this.playerRig = createCharacterRig(this.outfitId, this.textures.contactShadow, !this.isSoftwareGl, undefined, this.textures.faceTex);
    this.playerRig.group.position.set(this.px, this.py, this.pz);
    this.playerRig.group.rotation.y = this.pYaw;
    this.scene.add(this.playerRig.group);

    // Objective beacon (golden light beam + ground ring)
    this.beaconGroup = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 2.2, 65, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beam.position.y = 32.5;
    this.beaconGroup.add(beam);
    this.beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.4, 28),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }),
    );
    this.beaconRing.rotation.x = -Math.PI / 2;
    this.beaconRing.position.y = 0.4;
    this.beaconGroup.add(this.beaconRing);
    this.beaconGroup.visible = false;
    this.scene.add(this.beaconGroup);

    // Monsoon rain particle field (active when weather === 'monsoon')
    const rainCount = 650;
    const rainPos = new Float32Array(rainCount * 3);
    this.rainVel = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 90;
      rainPos[i * 3 + 1] = Math.random() * 42;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
      this.rainVel[i] = 28 + Math.random() * 14;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.35,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.rainPoints = new THREE.Points(rainGeo, rainMat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);

    // Spawn parked vehicles, living AI traffic, police interceptors & Indian pedestrians
    this.spawnInitialWorldActors();

    // Auto-queue first mission for players exploring immediately
    if (!this.completedMissions.includes(MISSIONS[0].id)) {
      this.activeMission = MISSIONS[0];
      this.missionStepIdx = 0;
    }

    // Apply saved audio/quality/weather settings
    this.audio.setMuted(this.settings.muted);
    this.applyAtmosphere(0);

    // Pre-compile shaders once on GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.pushHud();
    this.tick();
  }

  private spawnInitialWorldActors() {
    // 1. Parked vehicles at every landmark
    INITIAL_PARKED_VEHICLES.forEach((p) => {
      this.spawnVehicle(p.type, p.x, p.z, p.yaw, false, -1, 0, p.color);
    });

    // 2. Living AI Traffic vehicles cruising real Chitrakoot loops
    const trafficTypes: VehicleType[] = [
      'auto', 'e_rickshaw', 'sedan', 'bolero', 'royal_enfield', 'scorpio', 'bus', 'truck', 'auto', 'thar', 'sports_bike',
    ];
    let tIdx = 0;
    TRAFFIC_LOOPS.forEach((loop, loopIdx) => {
      const carsInLoop = Math.min(loop.length, 6);
      for (let i = 0; i < carsInLoop; i++) {
        const wpIdx = Math.floor((i / carsInLoop) * loop.length) % loop.length;
        const nextWp = loop[(wpIdx + 1) % loop.length];
        const [wx, wz] = loop[wpIdx];
        const yaw = Math.atan2(nextWp[0] - wx, nextWp[1] - wz);
        const type = trafficTypes[tIdx % trafficTypes.length];
        tIdx++;
        const ent = this.spawnVehicle(type, wx, wz, yaw, true, loopIdx, (wpIdx + 1) % loop.length);
        ent.speed = type === 'e_rickshaw' ? 7 : 10 + (i % 3) * 2.5;
      }
    });

    // 3. Two roaming UP Police patrols
    this.spawnVehicle('police', 165, -240, 0.8, true, 2, 3);
    this.spawnVehicle('police', 85, -70, -1.2, true, 1, 2);

    // 4. Indian Pedestrians walking in Market, Station, Ram Ghat, Sitapur, Parikrama
    const pedClusters: Array<[number, number, number, number]> = [
      [245, -280, 32, 8], // Karwi Market crowd
      [410, -390, 26, 5], // Railway Station pilgrims
      [-125, -5, 28, 6], // Ram Ghat devotees
      [-10, -120, 24, 4], // Sitapur
      [-232, 160, 20, 3], // Bharat Milap
      [225, 195, 18, 2], // Hanuman Dhara base
    ];
    const shirtPalette = [0xea580c, 0xf8fafc, 0x0284c7, 0xca8a04, 0x15803d, 0xbe123c, 0x7c3aed, 0x334155];
    const pantsPalette = [0x1e293b, 0x3f3f46, 0xf5f5f4, 0x1e3a5f, 0x451a03];
    let pCounter = 0;

    pedClusters.forEach(([cx, cz, r, count]) => {
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const dist = 6 + Math.random() * r * 0.7;
        const x = cx + Math.cos(ang) * dist;
        const z = cz + Math.sin(ang) * dist;
        const rig = createCharacterRig(
          'saffron_kurta',
          this.textures.contactShadow,
          false,
          {
            shirt: shirtPalette[pCounter % shirtPalette.length],
            pants: pantsPalette[pCounter % pantsPalette.length],
            accent: 0xfbbf24,
          },
          this.textures.faceTex,
        );
        rig.group.position.set(x, groundHeightAt(x, z), z);
        this.scene.add(rig.group);
        pCounter++;

        this.pedestrians.push({
          rig,
          x,
          z,
          yaw: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 1.1,
          originX: cx,
          originZ: cz,
          targetX: cx + (Math.random() - 0.5) * r * 1.3,
          targetZ: cz + (Math.random() - 0.5) * r * 1.3,
          roamRadius: r,
          phase: Math.random() * 6.28,
        });
      }
    });
  }

  private spawnVehicle(
    type: VehicleType,
    x: number,
    z: number,
    yaw: number,
    isAI: boolean,
    loopIdx = -1,
    wpIdx = 0,
    customColor?: number,
  ): VehicleEntity {
    const rig = buildVehicleModel(type, this.textures, customColor);
    const y = groundHeightAt(x, z);
    rig.group.position.set(x, y, z);
    rig.group.rotation.y = yaw;
    this.scene.add(rig.group);

    const ent: VehicleEntity = {
      id: this.nextVehId++,
      type,
      rig,
      x,
      y,
      z,
      yaw,
      speed: 0,
      steer: 0,
      roll: 0,
      pitch: 0,
      wheelAngle: 0,
      isAI,
      isPolice: type === 'police',
      loopIdx,
      wpIdx,
      parked: !isAI,
      sirenPhase: Math.random() * 6.28,
    };
    this.vehicles.push(ent);
    return ent;
  }

  // =========================================================================
  // PUBLIC API FOR REACT UI
  // =========================================================================

  public attachMinimapCanvas(canvas: HTMLCanvasElement | null) {
    this.minimapCanvas = canvas;
  }

  public startGame() {
    this.audio.unlock();
    this.mode = 'playing';
    this.notify('Welcome to Chitrakoot', 'Press E near any vehicle to drive · Explore real landmarks!', 'amber');
    this.pushHud();
  }

  public togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.keys.clear();
      this.isPointerDown = false;
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
    }
    this.pushHud();
  }

  public resumeGame() {
    this.audio.unlock();
    if (this.mode === 'wasted') {
      // Respawn at District Hospital Karwi
      this.exitVehicleImmediate();
      this.px = 90;
      this.pz = -196;
      this.py = groundHeightAt(this.px, this.pz);
      this.health = this.maxHealth;
      this.wantedLevel = 0;
      this.wantedCooldown = 0;
      this.notify('Discharged from Hospital', 'Recovered at Chitrakoot District Hospital.', 'sky');
    }
    this.mode = 'playing';
    this.pushHud();
  }

  public setOutfit(id: OutfitId) {
    const def = OUTFITS.find((o) => o.id === id);
    if (!def) return;
    if (!this.unlockedOutfits.includes(id)) {
      if (this.money < def.cost) {
        this.notify('Not enough ₹', `Need ₹${def.cost.toLocaleString('en-IN')} to buy ${def.name}.`, 'red');
        return;
      }
      this.money -= def.cost;
      this.unlockedOutfits.push(id);
      this.audio.playCash();
    }
    this.outfitId = id;
    this.playerRig.setOutfit(id);
    this.notify('Outfit Changed', `Now wearing ${def.name}.`, 'emerald');
    this.saveProgress();
    this.pushHud();
  }

  public summonVehicle(type: VehicleType) {
    const spec = VEHICLE_SPECS[type];
    if (!this.unlockedVehicles.includes(type)) {
      if (this.money < spec.cost) {
        this.notify('Not enough ₹', `Need ₹${spec.cost.toLocaleString('en-IN')} to unlock ${spec.name}.`, 'red');
        return;
      }
      this.money -= spec.cost;
      this.unlockedVehicles.push(type);
      this.audio.playCash();
    }
    this.exitVehicleImmediate();
    const sx = this.px + Math.sin(this.pYaw) * 4.5;
    const sz = this.pz + Math.cos(this.pYaw) * 4.5;
    const ent = this.spawnVehicle(type, sx, sz, this.pYaw, false);
    this.enterVehicle(ent);
    this.mode = 'playing';
    this.notify(`${spec.name} Delivered`, 'Ready to ride across Chitrakoot!', 'amber');
    this.saveProgress();
    this.pushHud();
  }

  public startMission(id: string) {
    const m = MISSIONS.find((x) => x.id === id);
    if (!m) return;
    this.activeMission = m;
    this.missionStepIdx = 0;
    this.waypoint = null;
    if (m.startWanted) {
      this.wantedLevel = Math.max(this.wantedLevel, m.startWanted);
      this.wantedCooldown = 14;
    }
    this.mode = 'playing';
    this.notify(m.title, m.steps[0].label, 'amber');
    this.pushHud();
  }

  public setWaypointToLandmark(landmarkId: string) {
    const lm = LANDMARK_MAP[landmarkId];
    if (!lm) return;
    this.waypoint = { x: lm.x, z: lm.z, label: lm.name };
    this.notify('GPS Route Set', lm.name, 'sky');
    this.pushHud();
  }

  public fastTravelToLandmark(landmarkId: string) {
    const lm = LANDMARK_MAP[landmarkId];
    if (!lm) return;
    const targetX = lm.x + (lm.id === 'ram_ghat' ? -8 : 0);
    const targetZ = lm.z + (lm.id === 'karwi_station' ? 28 : lm.id === 'hanuman_dhara' ? -42 : 0);
    const ty = groundHeightAt(targetX, targetZ);

    if (this.currentVehicle) {
      this.currentVehicle.x = targetX;
      this.currentVehicle.z = targetZ;
      this.currentVehicle.y = ty;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(targetX, ty, targetZ);
    }
    this.px = targetX;
    this.pz = targetZ;
    this.py = ty;
    this.pvy = 0;
    this.isSitting = false;
    this.playerRig.group.position.set(targetX, ty, targetZ);
    this.mode = 'playing';
    this.notify(`Arrived at ${lm.name}`, lm.hindiName, 'amber');
    this.pushHud();
  }

  public updateSettings(partial: Partial<GameSettings>) {
    this.settings = { ...this.settings, ...partial };
    this.audio.setMuted(this.settings.muted);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.settings.quality !== 'low';
    this.renderer.setPixelRatio(
      this.isSoftwareGl
        ? 1
        : this.settings.quality === 'low'
          ? 1
          : this.settings.quality === 'medium'
            ? Math.min(window.devicePixelRatio, 1.35)
            : Math.min(window.devicePixelRatio, 2),
    );
    this.saveProgress();
    this.pushHud();
  }

  public setTimeOfDay(hour: number) {
    this.timeOfDay = ((hour % 24) + 24) % 24;
    this.applyAtmosphere(0);
    this.pushHud();
  }

  public setWeather(w: WeatherMode) {
    this.settings.weather = w;
    this.rainPoints.visible = w === 'monsoon';
    this.saveProgress();
    this.pushHud();
  }

  public triggerPrimaryAction() {
    this.audio.unlock();
    if (this.mode !== 'playing') return;
    if (this.currentVehicle) {
      this.exitVehicle();
      return;
    }
    const nearest = this.findNearestVehicle(5.2);
    if (nearest) {
      this.enterVehicle(nearest);
    }
  }

  public triggerSecondaryAction() {
    this.audio.unlock();
    if (this.mode !== 'playing' || this.currentVehicle) return;
    if (this.isSitting) {
      this.isSitting = false;
      this.pushHud();
      return;
    }
    if (!this.currentPrompt) return;
    if (this.currentPrompt.action === 'sit') {
      const seat = this.findNearestSeat(4.5);
      if (seat) {
        this.px = seat.x;
        this.pz = seat.z;
        this.py = seat.y;
        this.pYaw = seat.yaw;
        this.isSitting = true;
      }
    } else if (this.currentPrompt.action === 'pray') {
      this.audio.playTempleBell();
      this.health = Math.min(this.maxHealth, this.health + 30);
      this.notify('Jai Shri Ram', 'Blessed at Chitrakoot shrine · +30 Health', 'amber');
    } else if (this.currentPrompt.action === 'buy_chai') {
      if (this.money >= 20) {
        this.money -= 20;
        this.health = this.maxHealth;
        this.stamina = 100;
        this.audio.playCash();
        this.notify('Masala Chai Enjoyed', 'Full health & stamina restored (−₹20)', 'emerald');
      }
    } else if (this.currentPrompt.action === 'refuel') {
      this.notify('Vehicle Refueled', 'Ready for the Karwi-Sitapur highway!', 'sky');
    }
    this.pushHud();
  }

  public triggerJump() {
    this.audio.unlock();
    if (this.mode !== 'playing' || this.currentVehicle) return;
    if (this.isSitting) {
      this.isSitting = false;
      return;
    }
    if (this.isGrounded) {
      this.pvy = 8.4;
      this.isGrounded = false;
    }
  }

  public triggerHorn() {
    this.audio.unlock();
    if (this.currentVehicle) {
      this.audio.playHorn(this.currentVehicle.type);
    }
  }

  public toggleHeadlights() {
    this.headlightsOn = !this.headlightsOn;
    this.pushHud();
  }

  public rotateCameraBy(dx: number, dy: number) {
    const sens = 0.0055 * this.settings.cameraSensitivity;
    this.camYaw -= dx * sens;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * sens, 0.08, 1.05);
    this.cameraManualTimer = 2.6;
  }

  public resetSave() {
    localStorage.removeItem(SAVE_KEY);
    this.money = 1500;
    this.outfitId = 'street_jacket';
    this.playerRig.setOutfit(this.outfitId);
    this.unlockedVehicles = ['royal_enfield', 'sedan', 'bolero', 'auto', 'e_rickshaw'];
    this.unlockedOutfits = ['street_jacket', 'saffron_kurta', 'white_kurta'];
    this.completedMissions = [];
    this.discoveredLandmarks = ['karwi_station'];
    this.stats = { distanceKm: 0, vehiclesDriven: 0, missionsDone: 0 };
    this.hasSave = false;
    this.activeMission = MISSIONS[0];
    this.missionStepIdx = 0;
    this.notify('Progress Reset', 'Starting fresh in Chitrakoot Dham.', 'sky');
    this.pushHud();
  }

  // =========================================================================
  // EVENTS & PERSISTENCE
  // =========================================================================

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private handleWindowBlur = () => {
    this.keys.clear();
    this.isPointerDown = false;
  };

  private handleResize = () => {
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    this.keys.add(code);
    if (this.mode === 'title' && (code === 'Enter' || code === 'Space')) {
      this.startGame();
      return;
    }
    if (code === 'Escape' || code === 'KeyP') {
      if (this.mode === 'playing' || this.mode === 'paused') this.togglePause();
      return;
    }
    if (this.mode !== 'playing') return;

    if (code === 'KeyE') {
      this.triggerPrimaryAction();
    } else if (code === 'KeyF') {
      this.triggerSecondaryAction();
    } else if (code === 'Space' && !this.currentVehicle) {
      e.preventDefault();
      this.triggerJump();
    } else if (code === 'KeyH') {
      this.triggerHorn();
    } else if (code === 'KeyL') {
      this.toggleHeadlights();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.audio.unlock();
    if (e.button === 0 || e.button === 2 || e.pointerType === 'touch') {
      this.isPointerDown = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.isPointerDown || this.mode !== 'playing') return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.rotateCameraBy(dx, dy);
  };

  private handlePointerUp = () => {
    this.isPointerDown = false;
  };

  private loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Partial<SaveData>;
      this.hasSave = true;
      if (typeof d.money === 'number') this.money = d.money;
      if (d.outfitId) this.outfitId = d.outfitId;
      if (Array.isArray(d.unlockedVehicles)) this.unlockedVehicles = d.unlockedVehicles;
      if (Array.isArray(d.unlockedOutfits)) this.unlockedOutfits = d.unlockedOutfits;
      if (Array.isArray(d.completedMissions)) this.completedMissions = d.completedMissions;
      if (Array.isArray(d.discoveredLandmarks)) this.discoveredLandmarks = d.discoveredLandmarks;
      if (d.stats) this.stats = { ...this.stats, ...d.stats };
      if (d.settings) this.settings = { ...this.settings, ...d.settings };
    } catch {
      // ignore corrupted save
    }
  }

  private saveProgress() {
    try {
      const data: SaveData = {
        money: this.money,
        outfitId: this.outfitId,
        unlockedVehicles: this.unlockedVehicles,
        unlockedOutfits: this.unlockedOutfits,
        completedMissions: this.completedMissions,
        discoveredLandmarks: this.discoveredLandmarks,
        stats: this.stats,
        settings: this.settings,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      this.hasSave = true;
    } catch {
      // ignore quota errors
    }
  }

  private notify(title: string, message: string, accent: HudNotification['accent'] = 'amber') {
    this.notification = { id: this.notifIdCounter++, title, message, accent };
    this.notifTimer = 4.2;
  }

  // =========================================================================
  // INTERACTIONS: VEHICLES, SEATS, SHRINES
  // =========================================================================

  private findNearestVehicle(maxDist: number): VehicleEntity | null {
    let best: VehicleEntity | null = null;
    let bestD = maxDist;
    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      const d = Math.hypot(v.x - this.px, v.z - this.pz);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  private findNearestSeat(maxDist: number) {
    for (const s of this.landmarks.seats) {
      if (Math.hypot(s.x - this.px, s.z - this.pz) < maxDist) return s;
    }
    return null;
  }

  private enterVehicle(v: VehicleEntity) {
    this.currentVehicle = v;
    v.isAI = false;
    v.parked = false;
    this.isSitting = false;
    const spec = VEHICLE_SPECS[v.type];
    this.stats.vehiclesDriven++;

    if (spec.isOpenAir) {
      this.playerRig.group.visible = true;
      v.rig.group.add(this.playerRig.group);
      this.playerRig.group.position.set(spec.seatOffset[0], spec.seatOffset[1] - 0.55, spec.seatOffset[2]);
      this.playerRig.group.rotation.set(0, 0, 0);
    } else {
      this.playerRig.group.visible = false;
    }
    this.camYaw = v.yaw + Math.PI;
    this.camDist = spec.category === 'heavy' ? 13.5 : spec.category === 'bike' ? 6.5 : 8.5;
    if (v.isPolice && this.wantedLevel === 0) {
      this.notify('UP Police Cruiser', 'Press H for horn · Patrol Karwi streets!', 'sky');
    } else {
      this.notify(spec.name, spec.hindiName, 'amber');
    }
    this.pushHud();
  }

  private exitVehicleImmediate() {
    if (!this.currentVehicle) return;
    const v = this.currentVehicle;
    this.scene.add(this.playerRig.group);
    this.playerRig.group.visible = true;
    const sideX = -Math.cos(v.yaw) * (VEHICLE_SPECS[v.type].width * 0.85 + 0.95);
    const sideZ = Math.sin(v.yaw) * (VEHICLE_SPECS[v.type].width * 0.85 + 0.95);
    this.px = v.x + sideX;
    this.pz = v.z + sideZ;
    this.py = groundHeightAt(this.px, this.pz);
    this.pYaw = v.yaw;
    this.playerRig.group.position.set(this.px, this.py, this.pz);
    this.playerRig.group.rotation.set(0, this.pYaw, 0);
    v.speed *= 0.25;
    this.currentVehicle = null;
    this.camDist = 7.4;
  }

  private exitVehicle() {
    this.exitVehicleImmediate();
    this.pushHud();
  }

  // =========================================================================
  // MAIN SIMULATION LOOP
  // =========================================================================

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.fpsSamples++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.currentFps = Math.round(this.fpsSamples / this.fpsTimer);
      this.fpsSamples = 0;
      this.fpsTimer = 0;
    }

    // Animate Mandakini water, volumetric clouds & Karwi express train continuously
    this.env.waterUniforms.uTime.value = this.elapsed;
    this.env.skyUniforms.uTime.value = this.elapsed;
    this.trainPos = (this.trainPos + dt * 14) % 420;
    this.landmarks.trainGroup.position.x = -210 + this.trainPos;

    // Day/night atmosphere update
    if (this.mode === 'playing' && this.settings.daySpeed > 0) {
      this.timeOfDay = (this.timeOfDay + dt * 0.045 * this.settings.daySpeed) % 24;
    }
    this.applyAtmosphere(dt);

    if (this.mode === 'title') {
      // Sweeping aerial cinematic orbit over Ram Ghat, Mandakini River & Kamadgiri!
      const ang = this.elapsed * 0.14;
      const cx = -95 + Math.cos(ang) * 145;
      const cz = -15 + Math.sin(ang) * 135;
      this.camera.position.set(cx, 54 + Math.sin(ang * 1.4) * 8, cz);
      this.camera.lookAt(-125, 4, -5);
      this.updatePedestrians(dt);
      this.updateAITraffic(dt, false);
    } else if (this.mode === 'playing') {
      this.updatePlayerOrVehicle(dt);
      this.updateAITraffic(dt, true);
      this.updatePedestrians(dt);
      this.updateWantedAndPolice(dt);
      this.updateMissionsAndPrompts(dt);
      this.updateCamera(dt);
    }

    // Update monsoon rain streaks centered on camera
    if (this.rainPoints.visible) {
      const attr = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        let ry = attr.getY(i) - this.rainVel[i] * dt;
        if (ry < -4) ry = 38;
        attr.setY(i, ry);
      }
      attr.needsUpdate = true;
      this.rainPoints.position.set(this.camera.position.x, this.camera.position.y - 12, this.camera.position.z);
    }

    if (this.notifTimer > 0) {
      this.notifTimer -= dt;
      if (this.notifTimer <= 0) this.notification = null;
    }

    this.renderer.render(this.scene, this.camera);

    this.hudAccum += dt;
    if (this.hudAccum >= 0.08) {
      this.hudAccum = 0;
      this.pushHud();
    }

    this.minimapAccum += dt;
    if (this.minimapAccum >= 0.09) {
      this.minimapAccum = 0;
      this.renderMinimap();
    }

    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.frameId = requestAnimationFrame(this.tick);
  };

  private applyAtmosphere(_dt: number) {
    const h = this.timeOfDay;
    const sunAngle = ((h - 6) / 12) * Math.PI;
    const sunY = Math.sin(sunAngle);
    const sunX = Math.cos(sunAngle);
    this.env.skyUniforms.uSunDir.value.set(sunX, Math.max(-0.2, sunY), -0.35).normalize();
    this.env.waterUniforms.uSunDir.value.copy(this.env.skyUniforms.uSunDir.value);

    const isNight = h < 5.4 || h > 19.3;
    const isGolden = (h >= 5.4 && h <= 7.8) || (h >= 16.8 && h <= 19.3);

    if (isNight) {
      _colorA.setHex(0x0b1528);
      _colorB.setHex(0x162138);
      this.sunLight.color.setHex(0x8faadc);
      this.sunLight.intensity = 0.55;
      this.hemiLight.color.setHex(0x3a4f7a);
      this.hemiLight.groundColor.setHex(0x1f1912);
      this.hemiLight.intensity = 0.44;
      this.env.skyUniforms.uCloudTint.value.setHex(0x2d3a55);
      (this.env.starsPoints.material as THREE.PointsMaterial).opacity = 0.9;
    } else if (isGolden) {
      _colorA.setHex(0x2f548c);
      _colorB.setHex(0xeb9b56);
      this.sunLight.color.setHex(0xffbe70);
      this.sunLight.intensity = 1.75;
      this.hemiLight.color.setHex(0xf3b886);
      this.hemiLight.groundColor.setHex(0x6e4f34);
      this.hemiLight.intensity = 0.68;
      this.env.skyUniforms.uCloudTint.value.setHex(0xffcfa0);
      (this.env.starsPoints.material as THREE.PointsMaterial).opacity = 0.14;
    } else {
      _colorA.setHex(0x2563ab);
      _colorB.setHex(0xdcd0ba);
      this.sunLight.color.setHex(0xfff2d8);
      this.sunLight.intensity = 1.95;
      this.hemiLight.color.setHex(0xa8cef5);
      this.hemiLight.groundColor.setHex(0x8a6d4b);
      this.hemiLight.intensity = 0.74;
      this.env.skyUniforms.uCloudTint.value.setHex(0xfffbf2);
      (this.env.starsPoints.material as THREE.PointsMaterial).opacity = 0;
    }

    // Weather modulation
    let fogDensity = 0.00118;
    let cloudCover = 0.42;
    if (this.settings.weather === 'monsoon') {
      _colorA.lerp(new THREE.Color(0x3f4c5e), 0.7);
      _colorB.lerp(new THREE.Color(0x5e6e82), 0.65);
      this.env.skyUniforms.uCloudTint.value.setHex(0x64748b);
      this.sunLight.intensity *= 0.6;
      fogDensity = 0.0023;
      cloudCover = 0.88;
    } else if (this.settings.weather === 'mist') {
      _colorB.lerp(new THREE.Color(0xd6d3cb), 0.52);
      fogDensity = 0.003;
      cloudCover = 0.68;
    } else if (this.settings.weather === 'golden') {
      _colorB.lerp(new THREE.Color(0xe6a15c), 0.48);
      this.env.skyUniforms.uCloudTint.value.setHex(0xffcf94);
      fogDensity = 0.0017;
      cloudCover = 0.5;
    }
    this.env.skyUniforms.uCloudCover.value = cloudCover;

    this.env.skyUniforms.uTopColor.value.copy(_colorA);
    this.env.skyUniforms.uHorizonColor.value.copy(_colorB);
    (this.scene.background as THREE.Color).copy(_colorB);
    this.fog.color.copy(_colorB);
    this.fog.density = fogDensity;

    // Position sun directional shadow rig relative to player so shadows stay razor-sharp everywhere
    const tx = this.currentVehicle ? this.currentVehicle.x : this.px;
    const tz = this.currentVehicle ? this.currentVehicle.z : this.pz;
    this.sunLight.position.set(tx + sunX * 140, Math.max(45, sunY * 190 + 40), tz - 90);
    this.sunLight.target.position.set(tx, 0, tz);

    // Night illumination for streetlights, glowing Karwi building windows, Ram Ghat Aarti diyas & vehicle headlights
    const nightBoost = isNight ? 1.0 : isGolden ? 0.58 : 0.1;
    this.env.lampBulbMats.forEach((m) => (m.emissiveIntensity = nightBoost * 2.4));
    this.landmarks.diyaMats.forEach((m) => (m.emissiveIntensity = 0.6 + nightBoost * 2.4 + Math.sin(this.elapsed * 7) * 0.25));
    this.landmarks.windowEmissiveMats.forEach((m) => (m.emissiveIntensity = isNight ? 1.15 : isGolden ? 0.48 : 0.04));
    this.landmarks.aartiGlowLights.forEach((l) => (l.intensity = isNight ? 4.5 : isGolden ? 2.8 : 0.65));

    // Real vehicle headlight SpotLight beam at dusk/night or when toggled with L
    if (this.currentVehicle && (this.headlightsOn || isNight || isGolden)) {
      const v = this.currentVehicle;
      const fx = Math.sin(v.yaw);
      const fz = Math.cos(v.yaw);
      this.vehicleSpot.position.set(v.x + fx * 1.6, v.y + 1.25, v.z + fz * 1.6);
      this.vehicleSpotTarget.position.set(v.x + fx * 26, v.y, v.z + fz * 26);
      this.vehicleSpot.intensity = isNight ? 28 : 14;
    } else {
      this.vehicleSpot.intensity = 0;
    }
  }

  private resolveBuildingCollision(x: number, z: number, radius: number): [number, number, boolean] {
    let hit = false;
    let nx = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, x));
    let nz = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, z));
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      const closestX = Math.max(c.minX, Math.min(nx, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(nz, c.maxZ));
      const dx = nx - closestX;
      const dz = nz - closestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        hit = true;
        const d = Math.sqrt(dSq) || 0.001;
        const push = radius - d;
        nx += (dx / d) * push;
        nz += (dz / d) * push;
      }
    }
    return [nx, nz, hit];
  }

  private updatePlayerOrVehicle(dt: number) {
    const fKey = this.keys.has('KeyW') || this.keys.has('ArrowUp');
    const bKey = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    const lKey = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const rKey = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const shiftKey = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.mobileInput.sprint;
    const spaceKey = this.keys.has('Space') || this.mobileInput.handbrake;

    if (this.currentVehicle) {
      const v = this.currentVehicle;
      const spec = VEHICLE_SPECS[v.type];
      const maxSpd = spec.maxSpeedKmh / 3.6;

      let throttle = fKey ? 1 : this.mobileInput.throttle;
      let brake = bKey ? 1 : this.mobileInput.brake;
      let steerInput = (lKey ? 1 : 0) - (rKey ? 1 : 0);
      if (Math.abs(this.mobileInput.steer) > 0.05) steerInput = -this.mobileInput.steer;

      if (throttle > 0.05) {
        v.speed += spec.accel * throttle * dt;
      } else if (brake > 0.05) {
        if (v.speed > 1.2) v.speed -= spec.brake * brake * dt;
        else v.speed -= spec.accel * 0.52 * brake * dt;
      } else {
        // Natural rolling drag
        v.speed *= Math.exp(-1.8 * dt);
      }

      if (spaceKey) {
        v.speed *= Math.exp(-5.0 * dt);
      }
      v.speed = THREE.MathUtils.clamp(v.speed, -maxSpd * 0.38, maxSpd);

      // Steering response scales realistically with velocity
      const steerFactor = Math.min(1, Math.abs(v.speed) / 4.5) * (v.speed >= -0.2 ? 1 : -1);
      v.steer = THREE.MathUtils.lerp(v.steer, steerInput * (spaceKey ? 1.35 : 1), 1 - Math.exp(-9 * dt));
      v.yaw += v.steer * spec.turnRate * steerFactor * dt;

      const oldX = v.x;
      const oldZ = v.z;
      const nextX = v.x + Math.sin(v.yaw) * v.speed * dt;
      const nextZ = v.z + Math.cos(v.yaw) * v.speed * dt;

      const [rx, rz, hitWall] = this.resolveBuildingCollision(nextX, nextZ, spec.width * 0.55 + 0.45);
      v.x = rx;
      v.z = rz;
      if (hitWall && Math.abs(v.speed) > 4) {
        this.audio.playImpact(Math.abs(v.speed) / 20);
        v.speed *= -0.22;
      }

      // Riverbank wading guard (cannot drive deep underwater outside bridges!)
      if (isOnBridge(v.x, v.z) === null) {
        const riv = riverCenterAndWidthAtZ(v.z);
        if (Math.abs(v.x - riv.x) < riv.halfWidth - 3.5) {
          v.x = oldX;
          v.z = oldZ;
          v.speed *= -0.25;
        }
      }

      const targetY = groundHeightAt(v.x, v.z);
      v.y = THREE.MathUtils.lerp(v.y, targetY, 1 - Math.exp(-16 * dt));

      // Distance stats
      this.stats.distanceKm += Math.hypot(v.x - oldX, v.z - oldZ) / 1000;

      // Suspension body roll & pitch tilt
      const targetRoll = -v.steer * Math.min(1, Math.abs(v.speed) / 16) * (spec.category === 'bike' ? 0.36 : 0.08);
      const targetPitch = (throttle > 0.1 ? -0.028 : brake > 0.1 ? 0.04 : 0) * Math.min(1, Math.abs(v.speed) / 10 + 0.25);
      v.roll = THREE.MathUtils.lerp(v.roll, targetRoll, 1 - Math.exp(-10 * dt));
      v.pitch = THREE.MathUtils.lerp(v.pitch, targetPitch, 1 - Math.exp(-10 * dt));

      // Wheel rotation & front wheel steering pivot
      v.wheelAngle += (v.speed / 0.35) * dt;
      v.rig.wheels.forEach((w) => (w.rotation.x = v.wheelAngle));
      v.rig.frontWheelPivots.forEach((p) => (p.rotation.y = v.steer * 0.45));

      // Apply transform & head/tail light glow
      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.y = v.yaw;
      v.rig.bodyGroup.rotation.z = v.roll;
      v.rig.bodyGroup.rotation.x = v.pitch;

      const isDark = this.timeOfDay < 5.6 || this.timeOfDay > 19.0;
      const headInt = this.headlightsOn || isDark ? 2.4 : 0.2;
      v.rig.headlightMats.forEach((m) => (m.emissiveIntensity = headInt));
      v.rig.taillightMats.forEach((m) => (m.emissiveIntensity = brake > 0.1 ? 2.4 : 0.35));

      // Sync player coordinates to vehicle
      this.px = v.x;
      this.py = v.y;
      this.pz = v.z;
      this.pYaw = v.yaw;

      if (spec.isOpenAir) {
        this.playerRig.updateAnim(this.elapsed, Math.abs(v.speed), false, true, false, true, dt);
      }

      // Check collisions against other vehicles (triggers wanted level if violent!)
      for (let i = 0; i < this.vehicles.length; i++) {
        const other = this.vehicles[i];
        if (other.id === v.id) continue;
        const dx = v.x - other.x;
        const dz = v.z - other.z;
        const minDist = (spec.width + VEHICLE_SPECS[other.type].width) * 0.52 + 0.65;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDist * minDist && dSq > 0.001) {
          const d = Math.sqrt(dSq);
          const overlap = minDist - d;
          v.x += (dx / d) * overlap * 0.5;
          v.z += (dz / d) * overlap * 0.5;
          other.x -= (dx / d) * overlap * 0.5;
          other.z -= (dz / d) * overlap * 0.5;
          if (Math.abs(v.speed) > 8) {
            this.audio.playImpact(Math.abs(v.speed) / 22);
            v.speed *= 0.6;
            if (other.isPolice) this.addWanted(2);
            else if (Math.abs(v.speed) > 11) this.addWanted(1);
          }
        }
      }

      // Engine audio
      const maxSiren = this.wantedLevel > 0 ? 0.75 : 0;
      this.audio.updateEngine(true, v.type, Math.abs(v.speed) / maxSpd, throttle, dt, maxSiren);
    } else {
      // ON-FOOT THIRD-PERSON MOVEMENT
      this.audio.updateEngine(false, null, 0, 0, dt, this.wantedLevel > 0 ? 0.65 : 0);

      let inputX = (rKey ? 1 : 0) - (lKey ? 1 : 0) + this.mobileInput.moveX;
      let inputZ = (fKey ? 1 : 0) - (bKey ? 1 : 0) + this.mobileInput.moveY;
      const mag = Math.hypot(inputX, inputZ);

      if (mag > 0.1) {
        if (this.isSitting) this.isSitting = false;
        const nx = inputX / Math.max(1, mag);
        const nz = inputZ / Math.max(1, mag);
        // Move relative to camera yaw
        const forwardX = -Math.sin(this.camYaw);
        const forwardZ = -Math.cos(this.camYaw);
        const rightX = Math.cos(this.camYaw);
        const rightZ = -Math.sin(this.camYaw);
        const moveX = forwardX * nz + rightX * nx;
        const moveZ = forwardZ * nz + rightZ * nx;

        const running = shiftKey && this.stamina > 4;
        const targetSpd = running ? 9.6 : 4.8;
        if (running) this.stamina = Math.max(0, this.stamina - dt * 16);
        else this.stamina = Math.min(100, this.stamina + dt * 12);

        this.pSpeed = THREE.MathUtils.lerp(this.pSpeed, targetSpd, 1 - Math.exp(-12 * dt));
        const targetYaw = Math.atan2(moveX, moveZ);
        let diff = targetYaw - this.pYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.pYaw += diff * (1 - Math.exp(-14 * dt));

        const nextX = this.px + moveX * this.pSpeed * dt;
        const nextZ = this.pz + moveZ * this.pSpeed * dt;
        const [rx, rz] = this.resolveBuildingCollision(nextX, nextZ, 0.55);
        this.stats.distanceKm += Math.hypot(rx - this.px, rz - this.pz) / 1000;
        this.px = rx;
        this.pz = rz;

        if (this.isGrounded) {
          this.stepAccum += dt * (running ? 2.1 : 1.3);
          if (this.stepAccum > 0.55) {
            this.stepAccum = 0;
            this.audio.playStep();
          }
        }
      } else {
        this.pSpeed = THREE.MathUtils.lerp(this.pSpeed, 0, 1 - Math.exp(-14 * dt));
        this.stamina = Math.min(100, this.stamina + dt * 18);
      }

      // Vertical physics + ground clamping (can wade gently at Mandakini ghats!)
      const floorY = Math.max(RIVER_LEVEL - 0.55, groundHeightAt(this.px, this.pz));
      if (!this.isGrounded || this.py > floorY + 0.08) {
        this.pvy -= 22 * dt;
        this.py += this.pvy * dt;
        if (this.py <= floorY) {
          this.py = floorY;
          this.pvy = 0;
          this.isGrounded = true;
        }
      } else {
        this.py = floorY;
      }

      this.playerRig.group.position.set(this.px, this.py, this.pz);
      this.playerRig.group.rotation.y = this.pYaw;
      this.playerRig.updateAnim(this.elapsed, this.pSpeed, shiftKey && this.pSpeed > 6, this.isGrounded, this.isSitting, false, dt);
    }
  }

  private updateAITraffic(dt: number, allowChase: boolean) {
    const densityCap = Math.max(4, Math.floor(this.vehicles.length * this.settings.trafficDensity));
    const playerX = this.px;
    const playerZ = this.pz;

    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      if (!v.isAI) continue;
      if (i > densityCap && !v.isPolice) {
        v.rig.group.visible = false;
        continue;
      }
      v.rig.group.visible = true;

      // Police beacon flashing effect
      if (v.isPolice && v.rig.beaconRed && v.rig.beaconBlue) {
        v.sirenPhase += dt * (this.wantedLevel > 0 ? 14 : 3.2);
        const f = Math.sin(v.sirenPhase) > 0;
        v.rig.beaconRed.emissiveIntensity = f ? 2.6 : 0.25;
        v.rig.beaconBlue.emissiveIntensity = f ? 0.25 : 2.6;
      }

      let tx = 0;
      let tz = 0;
      let cruiseSpd = v.type === 'e_rickshaw' ? 6.5 : v.type === 'bus' || v.type === 'truck' ? 9.5 : 11.5;

      if (allowChase && v.isPolice && this.wantedLevel > 0) {
        tx = playerX;
        tz = playerZ;
        cruiseSpd = 18 + this.wantedLevel * 2.5;
        // Ramming damage if police intercepts player
        const pd = Math.hypot(v.x - playerX, v.z - playerZ);
        if (pd < 4.2) {
          this.health = Math.max(0, this.health - dt * 14 * this.wantedLevel);
          if (this.health <= 0) {
            this.mode = 'wasted';
            this.pushHud();
          }
        }
      } else if (v.loopIdx >= 0) {
        const loop = TRAFFIC_LOOPS[v.loopIdx];
        const wp = loop[v.wpIdx];
        tx = wp[0];
        tz = wp[1];
        if (Math.hypot(tx - v.x, tz - v.z) < 14) {
          v.wpIdx = (v.wpIdx + 1) % loop.length;
        }
      } else {
        continue;
      }

      const desiredYaw = Math.atan2(tx - v.x, tz - v.z);
      let diff = desiredYaw - v.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v.yaw += THREE.MathUtils.clamp(diff, -2.2 * dt, 2.2 * dt);

      v.speed = THREE.MathUtils.lerp(v.speed, cruiseSpd, dt * 2.5);
      v.x += Math.sin(v.yaw) * v.speed * dt;
      v.z += Math.cos(v.yaw) * v.speed * dt;
      v.y = groundHeightAt(v.x, v.z);
      v.wheelAngle += (v.speed / 0.35) * dt;
      v.rig.wheels.forEach((w) => (w.rotation.x = v.wheelAngle));
      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.y = v.yaw;
    }
  }

  private updatePedestrians(dt: number) {
    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      const dx = p.targetX - p.x;
      const dz = p.targetZ - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 2.2) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * p.roamRadius;
        p.targetX = p.originX + Math.cos(ang) * r;
        p.targetZ = p.originZ + Math.sin(ang) * r;
      } else {
        p.yaw = Math.atan2(dx, dz);
        p.x += (dx / d) * p.speed * dt;
        p.z += (dz / d) * p.speed * dt;
      }
      const py = groundHeightAt(p.x, p.z);
      p.rig.group.position.set(p.x, py, p.z);
      p.rig.group.rotation.y = p.yaw;
      p.rig.updateAnim(this.elapsed + p.phase, p.speed, false, true, false, false, dt);

      // Gentle wanted trigger if speeding vehicle strikes pedestrian
      if (this.currentVehicle && Math.abs(this.currentVehicle.speed) > 7.5) {
        if (Math.hypot(p.x - this.px, p.z - this.pz) < 2.6) {
          this.audio.playImpact(0.5);
          p.x += Math.sin(this.currentVehicle.yaw) * 4.5;
          p.z += Math.cos(this.currentVehicle.yaw) * 4.5;
          this.addWanted(1);
        }
      }
    }
  }

  private addWanted(stars: number) {
    const prev = this.wantedLevel;
    this.wantedLevel = Math.min(4, this.wantedLevel + stars);
    this.wantedCooldown = 18;
    if (this.wantedLevel > prev) {
      this.notify('UP Police Alert', `Wanted Level ${this.wantedLevel} — Evade the Kotwali interceptors!`, 'red');
    }
  }

  private updateWantedAndPolice(dt: number) {
    if (this.wantedLevel <= 0) return;
    let closestPolice = Infinity;
    for (const v of this.vehicles) {
      if (v.isPolice && v.id !== this.currentVehicle?.id) {
        closestPolice = Math.min(closestPolice, Math.hypot(v.x - this.px, v.z - this.pz));
      }
    }
    if (closestPolice > 75) {
      this.wantedCooldown -= dt;
      if (this.wantedCooldown <= 0) {
        this.wantedLevel = 0;
        this.money += 500;
        this.audio.playCash();
        this.notify('Escaped Police!', 'Lost the UP Police pursuit · +₹500', 'emerald');
      }
    } else {
      this.wantedCooldown = Math.min(18, this.wantedCooldown + dt * 0.5);
    }
  }

  private updateMissionsAndPrompts(_dt: number) {
    // Landmark discovery reward
    const lm = nearestLandmark(this.px, this.pz);
    if (!this.discoveredLandmarks.includes(lm.id) && Math.hypot(this.px - lm.x, this.pz - lm.z) < lm.radius * 0.85) {
      this.discoveredLandmarks.push(lm.id);
      this.money += 250;
      this.audio.playCash();
      this.notify(`Discovered: ${lm.name}`, `${lm.hindiName} · +₹250`, 'sky');
      this.saveProgress();
    }

    // Active Mission step tracking & golden beacon
    let beaconTarget: { x: number; z: number } | null = null;
    if (this.activeMission) {
      const step = this.activeMission.steps[this.missionStepIdx];
      if (step) {
        if (step.type === 'escape_police') {
          if (this.wantedLevel === 0) {
            this.advanceMission();
          }
        } else {
          beaconTarget = { x: step.x, z: step.z };
          const d = Math.hypot(this.px - step.x, this.pz - step.z);
          if (d <= step.radius && (step.type !== 'vehicle_reach' || this.currentVehicle !== null)) {
            this.advanceMission();
          }
        }
      }
    } else if (this.waypoint) {
      beaconTarget = this.waypoint;
      if (Math.hypot(this.px - this.waypoint.x, this.pz - this.waypoint.z) < 22) {
        this.notify('Destination Reached', this.waypoint.label, 'sky');
        this.waypoint = null;
      }
    }

    if (beaconTarget) {
      this.beaconGroup.visible = true;
      this.beaconGroup.position.set(beaconTarget.x, groundHeightAt(beaconTarget.x, beaconTarget.z), beaconTarget.z);
      const s = 1 + Math.sin(this.elapsed * 3.5) * 0.14;
      this.beaconRing.scale.set(s, s, 1);
    } else {
      this.beaconGroup.visible = false;
    }

    // Context-sensitive interaction prompt
    if (this.currentVehicle) {
      this.currentPrompt = {
        key: 'E',
        label: `Exit ${VEHICLE_SPECS[this.currentVehicle.type].name}`,
        action: 'exit_vehicle',
      };
    } else if (this.isSitting) {
      this.currentPrompt = { key: 'F', label: 'Stand Up', action: 'stand' };
    } else {
      const nearVeh = this.findNearestVehicle(5.2);
      if (nearVeh) {
        const sp = VEHICLE_SPECS[nearVeh.type];
        this.currentPrompt = { key: 'E', label: `Drive ${sp.name}`, sublabel: sp.hindiName, action: 'enter_vehicle' };
      } else {
        const seat = this.findNearestSeat(4.5);
        const bell = this.landmarks.shrineBellSpots.find((s) => Math.hypot(s.x - this.px, s.z - this.pz) < 8);
        const chai = this.landmarks.chaiSpots.find((s) => Math.hypot(s.x - this.px, s.z - this.pz) < 7);
        if (bell) {
          this.currentPrompt = { key: 'F', label: bell.label, action: 'pray' };
        } else if (chai) {
          this.currentPrompt = { key: 'F', label: chai.label, action: 'buy_chai' };
        } else if (seat) {
          this.currentPrompt = { key: 'F', label: seat.label, action: 'sit' };
        } else if (Math.hypot(this.landmarks.petrolSpot.x - this.px, this.landmarks.petrolSpot.z - this.pz) < 12) {
          this.currentPrompt = { key: 'F', label: 'Refuel at IndianOil', action: 'refuel' };
        } else {
          this.currentPrompt = null;
        }
      }
    }
  }

  private advanceMission() {
    if (!this.activeMission) return;
    this.missionStepIdx++;
    if (this.missionStepIdx >= this.activeMission.steps.length) {
      const m = this.activeMission;
      this.money += m.rewardMoney;
      this.stats.missionsDone++;
      if (!this.completedMissions.includes(m.id)) this.completedMissions.push(m.id);
      let extra = '';
      if (m.unlockVehicle && !this.unlockedVehicles.includes(m.unlockVehicle)) {
        this.unlockedVehicles.push(m.unlockVehicle);
        extra = ` · Unlocked ${VEHICLE_SPECS[m.unlockVehicle].name}!`;
      }
      this.audio.playMissionComplete();
      this.notify(`Mission Complete: ${m.title}`, `+₹${m.rewardMoney.toLocaleString('en-IN')}${extra}`, 'emerald');

      // Queue next uncompleted mission automatically
      const next = MISSIONS.find((x) => !this.completedMissions.includes(x.id)) ?? null;
      this.activeMission = next;
      this.missionStepIdx = 0;
      this.saveProgress();
    } else {
      const nextStep = this.activeMission.steps[this.missionStepIdx];
      this.audio.playCash();
      this.notify('Next Objective', nextStep.label, 'amber');
    }
    this.pushHud();
  }

  private updateCamera(dt: number) {
    // Gently re-center behind player/vehicle when driving and not dragging camera
    if (this.cameraManualTimer > 0) {
      this.cameraManualTimer -= dt;
    } else if (this.currentVehicle && Math.abs(this.currentVehicle.speed) > 1.5) {
      const targetYaw = this.currentVehicle.yaw + Math.PI;
      let diff = targetYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * (1 - Math.exp(-3.4 * dt));
    }

    const focusX = this.currentVehicle ? this.currentVehicle.x : this.px;
    const focusY = (this.currentVehicle ? this.currentVehicle.y + 1.85 : this.py + 1.65);
    const focusZ = this.currentVehicle ? this.currentVehicle.z : this.pz;

    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist;
    _vec3.set(
      focusX + Math.sin(this.camYaw) * horiz,
      focusY + vert,
      focusZ + Math.cos(this.camYaw) * horiz,
    );
    // Keep camera above terrain
    const camGround = groundHeightAt(_vec3.x, _vec3.z) + 1.4;
    if (_vec3.y < camGround) _vec3.y = camGround;

    const k = 1 - Math.exp(-8.5 * dt);
    this.camera.position.lerp(_vec3, k);

    _vec3B.set(focusX, focusY, focusZ);
    this.camera.lookAt(_vec3B);

    // Dynamic FOV widening during high-speed driving
    const spdKmh = this.currentVehicle ? Math.abs(this.currentVehicle.speed) * 3.6 : 0;
    const targetFov = 58 + Math.min(18, spdKmh * 0.12);
    if (Math.abs(targetFov - this.currentFov) > 0.05) {
      this.currentFov = THREE.MathUtils.lerp(this.currentFov, targetFov, 1 - Math.exp(-6 * dt));
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  // =========================================================================
  // GTA-STYLE MINIMAP 2D CANVAS RENDERER
  // =========================================================================

  private renderMinimap() {
    const c = this.minimapCanvas;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = 0.24; // pixels per world meter

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#171a15';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);

    const toM = (wx: number, wz: number): [number, number] => [
      (wx - this.px) * scale,
      (wz - this.pz) * scale,
    ];

    // Mandakini River
    ctx.beginPath();
    RIVER_POINTS.forEach(([rx, rz], idx) => {
      const [mx, my] = toM(rx, rz);
      if (idx === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Kamadgiri hill silhouette
    const [kx, ky] = toM(-315, 80);
    ctx.beginPath();
    ctx.arc(kx, ky, 92 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#2d4726';
    ctx.fill();

    // Road Network
    ROAD_SEGMENTS.forEach((seg) => {
      const [ax, ay] = toM(seg.a[0], seg.a[1]);
      const [bx, by] = toM(seg.b[0], seg.b[1]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = seg.kind === 'parikrama' ? '#c28852' : seg.kind === 'highway' ? '#94a3b8' : '#64748b';
      ctx.lineWidth = seg.kind === 'highway' ? 4.5 : 3;
      ctx.stroke();
    });

    // Landmark pins
    LANDMARKS.forEach((lm) => {
      const [lx, ly] = toM(lm.x, lm.z);
      if (Math.abs(lx) > cx + 8 || Math.abs(ly) > cy + 8) return;
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Police vehicles flashing blue/red dots when wanted
    this.vehicles.forEach((v) => {
      if (!v.isPolice && this.wantedLevel === 0) return;
      const [vx, vy] = toM(v.x, v.z);
      if (Math.abs(vx) > cx || Math.abs(vy) > cy) return;
      if (v.isPolice) {
        ctx.fillStyle = Math.sin(this.elapsed * 10) > 0 ? '#ef4444' : '#3b82f6';
        ctx.beginPath();
        ctx.arc(vx, vy, this.wantedLevel > 0 ? 4.2 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Active Mission Objective or GPS Waypoint
    let target: { x: number; z: number } | null = null;
    if (this.activeMission) {
      const step = this.activeMission.steps[this.missionStepIdx];
      if (step && step.type !== 'escape_police') target = { x: step.x, z: step.z };
    } else if (this.waypoint) {
      target = this.waypoint;
    }
    if (target) {
      let [tx, ty] = toM(target.x, target.z);
      const dist = Math.hypot(tx, ty);
      const edge = cx - 9;
      if (dist > edge) {
        tx = (tx / dist) * edge;
        ty = (ty / dist) * edge;
      }
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#12100d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Player heading arrow
    ctx.rotate(-this.pYaw + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0e0c0a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    // Unused helper silences TS lint cleanly
    void _vec3C;
  }

  private pushHud() {
    const lm = nearestLandmark(this.px, this.pz);
    const v = this.currentVehicle;
    const spdKmh = v ? Math.round(Math.abs(v.speed) * 3.6) : 0;
    let gear = 'N';
    if (v) {
      if (v.speed < -0.5) gear = 'R';
      else if (spdKmh < 2) gear = 'N';
      else if (spdKmh < 26) gear = '1';
      else if (spdKmh < 52) gear = '2';
      else if (spdKmh < 82) gear = '3';
      else if (spdKmh < 115) gear = '4';
      else gear = '5';
    }

    const activeStep = this.activeMission?.steps[this.missionStepIdx];
    this.onHudUpdate({
      mode: this.mode,
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      stamina: Math.round(this.stamina),
      money: this.money,
      wantedLevel: this.wantedLevel,
      wantedTimer: Math.max(0, Math.min(1, this.wantedCooldown / 18)),
      locationName: lm.name,
      locationHindi: lm.hindiName,
      timeOfDay: this.timeOfDay,
      weather: this.settings.weather,
      inVehicle: !!v,
      vehicleName: v ? VEHICLE_SPECS[v.type].name : '',
      vehicleHindi: v ? VEHICLE_SPECS[v.type].hindiName : '',
      vehicleType: v ? v.type : null,
      speedKmh: spdKmh,
      gear,
      headlightsOn: this.headlightsOn,
      isSitting: this.isSitting,
      outfitId: this.outfitId,
      unlockedVehicles: [...this.unlockedVehicles],
      unlockedOutfits: [...this.unlockedOutfits],
      completedMissions: [...this.completedMissions],
      activeMission:
        this.activeMission && activeStep
          ? {
              id: this.activeMission.id,
              title: this.activeMission.title,
              stepLabel: activeStep.label,
              stepIndex: this.missionStepIdx,
              totalSteps: this.activeMission.steps.length,
              distanceM: Math.round(Math.hypot(activeStep.x - this.px, activeStep.z - this.pz)),
              category: this.activeMission.category,
            }
          : null,
      waypoint: this.waypoint,
      prompt: this.currentPrompt,
      notification: this.notification,
      playerX: this.px,
      playerZ: this.pz,
      playerHeading: this.pYaw,
      discoveredLandmarks: [...this.discoveredLandmarks],
      stats: { ...this.stats },
      fps: this.currentFps,
      hasSave: this.hasSave,
    });
  }

  public getSettings(): GameSettings {
    return { ...this.settings };
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.audio.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
