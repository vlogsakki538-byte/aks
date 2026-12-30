import * as THREE from 'three';
import { RIVER_LEVEL, groundHeightAt } from '../worldData';
import { ProceduralTexturePack } from '../textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface SeatingSpot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  label: string;
}

export interface LandmarksBuild {
  colliders: ColliderBox[];
  seats: SeatingSpot[];
  diyaMats: THREE.MeshStandardMaterial[];
  windowEmissiveMats: THREE.MeshStandardMaterial[];
  trainGroup: THREE.Group;
  aartiGlowLights: THREE.PointLight[];
  shrineBellSpots: Array<{ x: number; z: number; label: string }>;
  chaiSpots: Array<{ x: number; z: number; label: string }>;
  petrolSpot: { x: number; z: number };
}

function registerBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Ornate Nagara-style carved stone temple spire with ratha projections, corner pilasters,
 * sculpted cornice bands, amalaka ring, brass kalash, and fluttering pennant.
 */
function addTempleShikhara(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  scale: number,
  stoneMat: THREE.Material,
  accentMat: THREE.Material,
  goldMat: THREE.Material,
  flagMat: THREE.Material,
  marigoldMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  // Molded double stone jagati plinth
  registerBox(g, 10.4, 0.85, 10.4, stoneMat, 0, 0.42, 0);
  registerBox(g, 9.2, 0.8, 9.2, accentMat, 0, 1.24, 0);
  // Front entry steps
  for (let s = 0; s < 3; s++) {
    registerBox(g, 4.2, 0.42, 1.2, stoneMat, 0, 0.22 + s * 0.42, 5.6 - s * 0.65, false);
  }
  // Sanctum walls + projecting ratha offsets
  registerBox(g, 7.4, 5.4, 7.4, stoneMat, 0, 4.3, 0);
  registerBox(g, 3.8, 5.2, 8.1, accentMat, 0, 4.2, 0);
  registerBox(g, 8.1, 5.2, 3.8, accentMat, 0, 4.2, 0);
  for (const [cx, cz] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) {
    registerBox(g, 0.9, 5.6, 0.9, accentMat, cx, 4.4, cz);
  }
  // Recessed glowing sanctum doorway + carved porch pillars
  registerBox(g, 2.6, 3.6, 0.45, new THREE.MeshStandardMaterial({ color: 0x261208, roughness: 0.9 }), 0, 3.4, 3.9, false);
  const innerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 2.4),
    new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.45 }),
  );
  innerGlow.position.set(0, 3.1, 4.14);
  g.add(innerGlow);
  for (const px of [-2.2, 2.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 4.2, 10), accentMat);
    col.position.set(px, 3.6, 5.1);
    col.castShadow = true;
    g.add(col);
  }
  registerBox(g, 5.6, 0.65, 2.4, accentMat, 0, 5.9, 4.8);
  // Hanging marigold garland over temple entrance
  const garland = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.9), marigoldMat);
  garland.position.set(0, 5.3, 6.02);
  g.add(garland);

  // Projecting stone cornice band + miniature corner spires (urushringas)
  registerBox(g, 9.0, 0.72, 9.0, accentMat, 0, 7.25, 0);
  for (const [ux, uz] of [[-2.9, -2.9], [2.9, -2.9], [-2.9, 2.9], [2.9, 2.9]]) {
    const mini = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.4, 8), stoneMat);
    mini.position.set(ux, 9.2, uz);
    mini.castShadow = true;
    g.add(mini);
    const mc = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.75, 8), goldMat);
    mc.position.set(ux, 11.2, uz);
    g.add(mc);
  }

  // Curvilinear stepped Nagara Shikhara spire
  for (let i = 0; i < 8; i++) {
    const t = i / 8;
    const rTop = 3.2 * (1 - t * 0.78);
    const rBot = 3.7 * (1 - t * 0.74);
    const tier = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, 1.25, 8),
      i % 2 === 0 ? stoneMat : accentMat,
    );
    tier.rotation.y = Math.PI / 8;
    tier.position.y = 8.1 + i * 1.12;
    tier.castShadow = true;
    g.add(tier);
  }
  const amalaka = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.36, 10, 20), accentMat);
  amalaka.rotation.x = Math.PI / 2;
  amalaka.position.y = 17.0;
  g.add(amalaka);
  const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.1, 14), goldMat);
  kalash.position.y = 18.2;
  g.add(kalash);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.6, 8), goldMat);
  pole.position.y = 20.2;
  g.add(pole);
  const flag = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.3, 3), flagMat);
  flag.rotation.z = -Math.PI / 2;
  flag.position.set(1.15, 21.0, 0);
  g.add(flag);

  parent.add(g);
}

/**
 * Ornate Bundelkhand / North Indian carved sandstone Torana entrance arch
 * replacing plain flat orange rectangles everywhere in the city.
 */
function addCarvedToranaGate(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  span: number,
  height: number,
  rotY: number,
  archStone: THREE.Material,
  creamMat: THREE.Material,
  accentMat: THREE.Material,
  goldMat: THREE.Material,
  marigoldMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const hw = span * 0.5;

  for (const side of [-1, 1]) {
    const px = side * hw;
    // Stepped molded pillar base
    registerBox(g, 3.4, 1.3, 3.4, creamMat, px, 0.65, 0);
    // Main carved ashlar pillar shaft
    registerBox(g, 2.5, height - 1.3, 2.5, archStone, px, (height - 1.3) * 0.5 + 1.3, 0);
    // Corner fluted moldings
    for (const [ox, oz] of [[-1.15, -1.15], [1.15, -1.15], [-1.15, 1.15], [1.15, 1.15]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, height - 1.6, 8), creamMat);
      col.position.set(px + ox, height * 0.5 + 0.3, oz);
      g.add(col);
    }
    // Ornate projecting capital band
    registerBox(g, 3.3, 0.9, 3.3, creamMat, px, height - 0.1, 0);
    // Mini rooftop chhatri pavilion atop each pillar
    for (const [cx, cz] of [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]]) {
      const mc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.2, 8), creamMat);
      mc.position.set(px + cx, height + 1.45, cz);
      g.add(mc);
    }
    const mdome = new THREE.Mesh(new THREE.SphereGeometry(1.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), accentMat);
    mdome.position.set(px, height + 2.5, 0);
    g.add(mdome);
    const mf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 8), goldMat);
    mf.position.set(px, height + 4.35, 0);
    g.add(mf);
  }

  // Carved horizontal entablature beam + overhanging cornice (chhajja)
  registerBox(g, span + 3.8, 2.3, 2.9, archStone, 0, height + 1.1, 0);
  registerBox(g, span + 4.4, 0.55, 3.6, creamMat, 0, height + 2.45, 0);
  registerBox(g, span + 4.2, 0.48, 3.3, creamMat, 0, height - 0.15, 0);
  // Central scalloped dome atop gate
  const cDome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), accentMat);
  cDome.position.set(0, height + 2.65, 0);
  g.add(cDome);
  const cFin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 10), goldMat);
  cFin.position.set(0, height + 5.8, 0);
  g.add(cFin);
  // Hanging marigold garlands across both faces
  for (const fz of [1.55, -1.55]) {
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(span - 2.2, 1.25), marigoldMat);
    gm.position.set(0, height - 0.85, fz);
    if (fz < 0) gm.rotation.y = Math.PI;
    g.add(gm);
  }
  // Brass bell hung at center arch
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.65, 12), goldMat);
  bell.position.set(0, height - 1.2, 0);
  g.add(bell);

  parent.add(g);
}

/**
 * Iconic North Indian wooden street-vendor pushcart (thela) stocked with fruits & umbrella.
 */
function addFruitCart(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  rotY: number,
  woodMat: THREE.Material,
  wheelMat: THREE.Material,
  awningMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  registerBox(g, 2.5, 0.22, 1.35, woodMat, 0, 0.96, 0);
  registerBox(g, 2.55, 0.28, 0.08, woodMat, 0, 1.15, 0.68, false);
  registerBox(g, 2.55, 0.28, 0.08, woodMat, 0, 1.15, -0.68, false);
  // Legs & 4 spoked cart wheels
  for (const [wx, wz] of [[-0.85, -0.72], [0.85, -0.72], [-0.85, 0.72], [0.85, 0.72]]) {
    const wh = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 14), wheelMat);
    wh.position.set(wx, 0.4, wz);
    g.add(wh);
  }
  // Fruit piles (oranges, mangoes, green apples)
  const colors = [0xf97316, 0xeab308, 0x22c55e, 0xef4444];
  for (let i = 0; i < 4; i++) {
    const fMat = new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.6 });
    const pile = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), fMat);
    pile.scale.set(1.25, 0.65, 1.2);
    pile.position.set(-0.78 + i * 0.52, 1.16, 0);
    g.add(pile);
  }
  // Sunshade umbrella pole & cloth canopy
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 6), wheelMat);
  pole.position.set(0, 1.95, 0);
  g.add(pole);
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.55, 8), awningMat);
  umb.position.set(0, 2.95, 0);
  umb.castShadow = true;
  g.add(umb);
  parent.add(g);
}

/**
 * Authentic roadside Chai Tapri stall with corrugated tin roof, wooden counter, brass kettle & bench.
 */
function addChaiStall(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  rotY: number,
  woodMat: THREE.Material,
  tinMat: THREE.Material,
  goldMat: THREE.Material,
  poleMat: THREE.Material,
  bulbMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  registerBox(g, 3.2, 1.05, 1.15, woodMat, 0, 0.52, 0);
  for (const [px, pz] of [[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.65, 6), poleMat);
    p.position.set(px, 1.32, pz);
    g.add(p);
  }
  const roof = registerBox(g, 3.8, 0.12, 2.2, tinMat, 0, 2.7, 0.15);
  roof.rotation.x = 0.12;
  // Brass tea kettle on counter
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), goldMat);
  kettle.position.set(-0.7, 1.24, 0.1);
  g.add(kettle);
  // Warm hanging bulb inside stall
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bulbMat);
  bulb.position.set(0, 2.38, 0.25);
  g.add(bulb);
  // Customer wooden bench
  registerBox(g, 2.4, 0.1, 0.45, woodMat, 0, 0.46, 1.45);
  registerBox(g, 0.12, 0.46, 0.4, poleMat, -0.95, 0.23, 1.45, false);
  registerBox(g, 0.12, 0.46, 0.4, poleMat, 0.95, 0.23, 1.45, false);
  parent.add(g);
}

/**
 * Overhead sagging Indian electric power line cable spanning two utility poles.
 */
function addPowerSpan(
  parent: THREE.Object3D,
  a: [number, number, number],
  b: [number, number, number],
  wireMat: THREE.Material,
) {
  for (const off of [-0.45, 0.45]) {
    const p0 = new THREE.Vector3(a[0] + off, a[1], a[2]);
    const p2 = new THREE.Vector3(b[0] + off, b[1], b[2]);
    const mid = p0.clone().lerp(p2, 0.5);
    mid.y -= 1.05;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.032, 4, false), wireMat);
    parent.add(tube);
  }
}

export function buildLandmarks(
  scene: THREE.Scene,
  textures: ProceduralTexturePack,
): LandmarksBuild {
  const colliders: ColliderBox[] = [];
  const seats: SeatingSpot[] = [];
  const diyaMats: THREE.MeshStandardMaterial[] = [];
  const windowEmissiveMats: THREE.MeshStandardMaterial[] = [];
  const aartiGlowLights: THREE.PointLight[] = [];
  const shrineBellSpots: Array<{ x: number; z: number; label: string }> = [];
  const chaiSpots: Array<{ x: number; z: number; label: string }> = [];

  const addCol = (cx: number, cz: number, hw: number, hd: number) => {
    colliders.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });
  };

  // Rich weathered PBR architectural material palette (zero flat neon orange/blue boxes)
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xb87648, bumpMap: textures.sandstoneBump, bumpScale: 0.18, roughness: 0.84 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xe3d4bc, bumpMap: textures.sandstoneBump, bumpScale: 0.12, roughness: 0.8 });
  const carvedArchMat = new THREE.MeshStandardMaterial({
    map: textures.carvedArchStone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.28,
    roughness: 0.8,
  });
  const warmTerracotta = new THREE.MeshStandardMaterial({ color: 0xa6442d, bumpMap: textures.sandstoneBump, bumpScale: 0.16, roughness: 0.78 });
  const deepCrimson = new THREE.MeshStandardMaterial({ color: 0x8f241f, roughness: 0.74 });
  const whiteMarble = new THREE.MeshPhysicalMaterial({ color: 0xf2ede4, roughness: 0.22, metalness: 0.05, clearcoat: 0.45 });
  const ghatStone = new THREE.MeshStandardMaterial({
    map: textures.sandstoneGhat,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.3,
    roughness: 0.86,
  });
  const wetGhatMat = new THREE.MeshStandardMaterial({
    map: textures.wetGhatStone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.32,
    roughness: 0.42,
    metalness: 0.08,
  });
  const templeStone = new THREE.MeshStandardMaterial({
    map: textures.templeCarved,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.28,
    roughness: 0.76,
  });
  const marathaMat = new THREE.MeshStandardMaterial({
    map: textures.marathaPink,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.25,
    roughness: 0.76,
  });
  const tinMat = new THREE.MeshStandardMaterial({
    map: textures.corrugatedTin,
    roughness: 0.56,
    metalness: 0.58,
  });
  const awningRedMat = new THREE.MeshStandardMaterial({ map: textures.stripedAwningRed, roughness: 0.86 });
  const awningTealMat = new THREE.MeshStandardMaterial({ map: textures.stripedAwningTeal, roughness: 0.86 });
  const marigoldMat = new THREE.MeshStandardMaterial({
    map: textures.marigoldGarland,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.75,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0ae2c, roughness: 0.2, metalness: 0.94 });
  const roofSlate = new THREE.MeshStandardMaterial({ color: 0x353230, roughness: 0.86 });
  const tankBlack = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.46, metalness: 0.2 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.48, metalness: 0.76 });
  const dishGrey = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.36, metalness: 0.42 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x623d1e, bumpMap: textures.barkBump, bumpScale: 0.16, roughness: 0.9 });
  const diyaMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xff8c1a,
    emissiveIntensity: 0.9,
    roughness: 0.15,
  });
  diyaMats.push(diyaMat);

  // Night-glowing multi-story Indian residential & shopfront facades with roughnessMap
  const facades = [
    textures.buildingOchre,
    textures.buildingCream,
    textures.buildingPeach,
    textures.buildingMint,
    textures.buildingTerracotta,
  ].map((map) => {
    const mat = new THREE.MeshStandardMaterial({
      map,
      bumpMap: textures.buildingBump,
      bumpScale: 0.26,
      roughnessMap: textures.buildingRough,
      roughness: 0.95,
      emissive: 0xffc67d,
      emissiveMap: textures.buildingEmissive,
      emissiveIntensity: 0.08,
      metalness: 0.06,
    });
    windowEmissiveMats.push(mat);
    return mat;
  });

  const addSign = (parent: THREE.Object3D, tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, rotY = 0) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, emissive: 0x2c1f10, emissiveIntensity: 0.24 }),
    );
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    parent.add(m);
  };

  const addRooftopDetails = (g: THREE.Group, w: number, h: number, d: number, seed: number) => {
    // Black Sintex water tank on concrete stand
    const sx = (seed % 2 === 0 ? 1 : -1) * w * 0.28;
    const sz = -d * 0.22;
    registerBox(g, 1.5, 0.7, 1.5, creamMat, sx, h + 0.95, sz, false);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 1.38, 14), tankBlack);
    tank.position.set(sx, h + 1.98, sz);
    tank.castShadow = true;
    g.add(tank);
    // DTH satellite dish
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.35), dishGrey);
    dish.position.set(-sx, h + 1.45, d * 0.18);
    dish.rotation.x = -0.85;
    g.add(dish);
  };

  // =========================================================================
  // 1. CHITRAKOOT DHAM KARWI RAILWAY STATION (420, -428)
  // =========================================================================
  let createdTrainGroup: THREE.Group;
  {
    const x = 420;
    const z = -428;
    const y = groundHeightAt(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const stationFacadeMat = new THREE.MeshStandardMaterial({
      map: textures.civicStationTex,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.2,
      roughness: 0.78,
    });
    // Main heritage station building with arched colonnade bays
    registerBox(g, 60, 9.6, 16, stationFacadeMat, 0, 4.8, 0);
    registerBox(g, 61.4, 0.95, 17.6, creamMat, 0, 9.75, 0);
    registerBox(g, 61.0, 0.65, 17.0, ochreMat, 0, 10.55, 0);
    // Central Heritage Clock Tower
    registerBox(g, 19, 15.2, 13.2, carvedArchMat, 0, 7.6, 0);
    registerBox(g, 20.2, 1.0, 14.2, creamMat, 0, 15.2, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.6, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), creamMat);
    dome.position.set(0, 15.6, 0);
    g.add(dome);
    // Clock dial + minute/hour hands
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.26, 22), whiteMarble);
    clock.rotation.x = Math.PI / 2;
    clock.position.set(0, 13.4, 6.7);
    g.add(clock);
    registerBox(g, 0.14, 1.1, 0.08, ironMat, 0, 13.8, 6.86, false);
    registerBox(g, 0.85, 0.12, 0.08, ironMat, 0.35, 13.4, 6.86, false);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.2, 12), goldMat);
    spire.position.set(0, 21.5, 0);
    g.add(spire);
    // Side rooftop mini-chhatris
    for (const cx of [-23, 23]) {
      const sDome = new THREE.Mesh(new THREE.SphereGeometry(2.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), warmTerracotta);
      sDome.position.set(cx, 11.2, 0);
      g.add(sDome);
      const sf = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.2, 8), goldMat);
      sf.position.set(cx, 14.0, 0);
      g.add(sf);
    }

    // Grand pillared entrance portico with marigold garland
    for (const cx of [-19, -9.5, 9.5, 19]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 6.0, 12), creamMat);
      col.position.set(cx, 3.0, 11.2);
      col.castShadow = true;
      g.add(col);
      registerBox(g, 1.8, 0.7, 1.8, ochreMat, cx, 0.35, 11.2);
    }
    registerBox(g, 44.5, 1.15, 6.4, creamMat, 0, 6.3, 11.2);
    registerBox(g, 45.2, 0.45, 7.0, warmTerracotta, 0, 7.1, 11.2);
    const stGarland = new THREE.Mesh(new THREE.PlaneGeometry(38, 1.05), marigoldMat);
    stGarland.position.set(0, 5.4, 14.5);
    g.add(stGarland);
    addSign(g, textures.stationSign, 22, 4.6, 0, 10.6, 6.75, 0);
    addSign(g, textures.stationSign, 17, 3.6, 0, 7.8, -8.2, Math.PI);

    // Paver forecourt plaza with planters, chai stall & fruit cart
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(92, 0.22, 38),
      new THREE.MeshStandardMaterial({ map: textures.footpathTile, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 }),
    );
    plaza.position.set(0, 0.08, 24);
    plaza.receiveShadow = true;
    g.add(plaza);
    addChaiStall(g, -26, 0.16, 18, 0.25, woodMat, tinMat, goldMat, ironMat, diyaMat);
    chaiSpots.push({ x: x - 26, z: z + 20, label: 'Chai at Karwi Station (₹20 · +Health)' });
    addFruitCart(g, 24, 0.16, 19, -0.3, woodMat, ironMat, awningRedMat);
    for (const [bx, bz] of [[-13, 16], [13, 16], [-13, 30], [13, 30]]) {
      registerBox(g, 2.2, 0.72, 2.2, carvedArchMat, bx, 0.46, bz);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 1), new THREE.MeshStandardMaterial({ color: 0x2f5e24, roughness: 0.92 }));
      bush.position.set(bx, 1.25, bz);
      g.add(bush);
    }

    // Covered Platform + tracks
    registerBox(g, 122, 1.45, 15.0, ghatStone, 0, 0.72, -15);
    const platRoof = registerBox(g, 98, 0.35, 11.4, tinMat, 0, 6.5, -15);
    platRoof.rotation.x = 0.04;
    for (let px = -42; px <= 42; px += 14) {
      registerBox(g, 0.52, 5.8, 0.52, ironMat, px, 3.6, -15);
    }
    const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.28, metalness: 0.92 });
    registerBox(g, 420, 0.3, 11, new THREE.MeshStandardMaterial({ color: 0x564e44, roughness: 0.98 }), 0, 0.15, -28, false);
    registerBox(g, 420, 0.18, 0.28, railMat, 0, 0.35, -26.5, false);
    registerBox(g, 420, 0.18, 0.28, railMat, 0, 0.35, -29.5, false);

    // LHB Express Train with glowing headlamp
    const trainGroup = new THREE.Group();
    const coachRed = new THREE.MeshPhysicalMaterial({ color: 0xa61e1e, roughness: 0.3, metalness: 0.48, clearcoat: 0.75 });
    const coachGrey = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.36 });
    const locoBlue = new THREE.MeshPhysicalMaterial({ color: 0x1e3a8a, roughness: 0.26, metalness: 0.58, clearcoat: 0.85 });
    registerBox(trainGroup, 16.5, 4.3, 3.45, locoBlue, 54, 2.55, -28);
    registerBox(trainGroup, 16.6, 0.65, 3.5, goldMat, 54, 1.4, -28);
    const trainHead = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 2.2 }));
    trainHead.position.set(62.3, 3.4, -28);
    trainGroup.add(trainHead);
    for (let i = 0; i < 4; i++) {
      const cx = 30 - i * 20;
      registerBox(trainGroup, 18.6, 3.9, 3.35, coachRed, cx, 2.35, -28);
      registerBox(trainGroup, 18.7, 0.68, 3.4, coachGrey, cx, 2.9, -28, false);
    }
    g.add(trainGroup);
    createdTrainGroup = trainGroup;

    scene.add(g);
    addCol(x, z, 30, 9);
  }

  // =========================================================================
  // 2. KARWI BUS STAND (335, -345)
  // =========================================================================
  {
    const x = 335;
    const z = -345;
    const y = groundHeightAt(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    registerBox(g, 42, 0.32, 26, new THREE.MeshStandardMaterial({ map: textures.footpathTile, roughness: 0.92 }), 0, 0.16, 10, false);
    const busFacade = new THREE.MeshStandardMaterial({ map: textures.civicHospitalTex, roughness: 0.8 });
    registerBox(g, 36, 5.6, 10, busFacade, 0, 2.8, -4);
    const canopy = registerBox(g, 39, 0.55, 16.5, tinMat, 0, 5.8, 2.2);
    canopy.rotation.x = 0.05;
    registerBox(g, 39.2, 0.65, 0.8, new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45 }), 0, 5.55, 10.4);
    for (const px of [-14, -5, 5, 14]) registerBox(g, 0.68, 5.6, 0.68, ochreMat, px, 2.8, 8);
    addSign(g, textures.busSign, 16, 3.6, 0, 6.8, 10.6, 0);
    registerBox(g, 6.5, 0.65, 1.0, carvedArchMat, -8, 0.35, 3);
    addChaiStall(g, 13, 0.28, 7, -0.4, woodMat, tinMat, goldMat, ironMat, diyaMat);
    seats.push({ x: x - 8, y: y + 0.5, z: z + 3, yaw: 0, label: 'Wait at Karwi Bus Stand' });
    scene.add(g);
    addCol(x, z - 4, 18, 6);
  }

  // =========================================================================
  // 3. RAM GHAT ON MANDAKINI RIVER (-112, -5)
  // =========================================================================
  {
    const x = -112;
    const z = -5;
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    // Lower wet mossy sandstone steps transitioning up to warm dry buff sandstone
    for (let s = 0; s < 8; s++) {
      const mat = s < 3 ? wetGhatMat : ghatStone;
      registerBox(g, 4.4, 1.35, 86, mat, 13 - s * 2.0, RIVER_LEVEL + s * 0.4 - 0.32, 0, false);
    }
    // Broad sandstone ghat promenade terrace
    registerBox(g, 27, 1.6, 94, ghatStone, -19, 0.2, 0, false);
    // Low sandstone edge coping piers along the terrace
    for (let dz = -40; dz <= 40; dz += 16) {
      registerBox(g, 1.2, 1.2, 1.2, creamMat, -1.5, 1.35, dz);
    }

    // Grand Carved Sandstone Entrance Torana Arch (replaces plain orange pillars!)
    addCarvedToranaGate(g, -23, 0.6, 0, 36, 11.4, Math.PI / 2, carvedArchMat, creamMat, warmTerracotta, goldMat, marigoldMat);

    // Riverside sculpted sandstone chhatris with stepped plinths & brass lanterns
    for (const cz of [-31, 31]) {
      registerBox(g, 7.2, 1.3, 7.2, ghatStone, -4.5, 1.6, cz);
      registerBox(g, 6.4, 0.45, 6.4, creamMat, -4.5, 2.45, cz);
      for (const [px, pz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
        const colm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 5.0, 12), creamMat);
        colm.position.set(-4.5 + px, 5.0, cz + pz);
        colm.castShadow = true;
        g.add(colm);
      }
      registerBox(g, 6.8, 0.55, 6.8, carvedArchMat, -4.5, 7.6, cz);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), warmTerracotta);
      dome.position.set(-4.5, 7.8, cz);
      g.add(dome);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.6, 10), goldMat);
      fin.position.set(-4.5, 11.8, cz);
      g.add(fin);
    }

    // Main Ram Ghat Riverfront Temple with Nagara Shikhara & marigold garland
    addTempleShikhara(g, -29, 0.85, -36, 1.0, templeStone, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    shrineBellSpots.push({ x: x - 20, z: z - 36, label: 'Ring Ram Ghat Temple Bell' });

    // Glowing Aarti brass lamp stands & floating leaf diyas on the Mandakini
    for (let dz = -32; dz <= 32; dz += 10.6) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, 1.75, 12), goldMat);
      stand.position.set(10.8, RIVER_LEVEL + 1.05, dz);
      g.add(stand);
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.25, 0.2, 12), goldMat);
      dish.position.set(10.8, RIVER_LEVEL + 1.95, dz);
      g.add(dish);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), diyaMat);
      flame.position.set(10.8, RIVER_LEVEL + 2.25, dz);
      g.add(flame);
    }
    for (let i = 0; i < 12; i++) {
      const fz = -34 + i * 6.2;
      const fx = 18 + (i % 3) * 4.5;
      const fDiya = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), diyaMat);
      fDiya.position.set(fx, RIVER_LEVEL + 0.14, fz);
      g.add(fDiya);
    }
    const aartiLight = new THREE.PointLight(0xff9b33, 3.0, 56, 1.6);
    aartiLight.position.set(9, RIVER_LEVEL + 5.5, 0);
    g.add(aartiLight);
    aartiGlowLights.push(aartiLight);

    // Detailed curved wooden Chitrakoot rowboats with benches, oars & shaded canopies
    for (const [bx, bz, rot, hasCanopy] of [
      [24, -18, 0.18, true],
      [29, 4, -0.32, false],
      [22, 22, 0.12, true],
      [34, -4, 0.42, false],
    ] as Array<[number, number, number, boolean]>) {
      const boat = new THREE.Group();
      boat.position.set(bx, RIVER_LEVEL + 0.16, bz);
      boat.rotation.y = rot;
      const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 4.9, 8, 12), woodMat);
      hull.rotation.x = Math.PI / 2;
      hull.scale.set(1.05, 1.0, 0.44);
      hull.position.y = 0.22;
      boat.add(hull);
      // Wooden thwarts / seating planks
      for (const tz of [-1.4, 0, 1.4]) {
        registerBox(boat, 1.75, 0.12, 0.42, ochreMat, 0, 0.56, tz, false);
      }
      // Crossed wooden oars
      const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 6), woodMat);
      oar.rotation.z = Math.PI / 2;
      oar.rotation.y = 0.35;
      oar.position.set(0.4, 0.68, 0.5);
      boat.add(oar);
      if (hasCanopy) {
        for (const [px, pz] of [[-0.75, -1.2], [0.75, -1.2], [-0.75, 1.2], [0.75, 1.2]]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.45, 6), woodMat);
          post.position.set(px, 1.15, pz);
          boat.add(post);
        }
        const canopy = new THREE.Mesh(
          new THREE.CylinderGeometry(1.1, 1.1, 2.8, 12, 1, true, 0, Math.PI),
          awningRedMat,
        );
        canopy.rotation.z = Math.PI / 2;
        canopy.rotation.x = Math.PI / 2;
        canopy.position.set(0, 1.55, 0);
        boat.add(canopy);
      }
      g.add(boat);
    }

    // Wooden mooring bollards on the water edge
    for (const mz of [-20, 0, 20]) {
      const bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.2, 8), woodMat);
      bPost.position.set(13.5, RIVER_LEVEL + 0.5, mz);
      g.add(bPost);
    }
    seats.push({ x: x - 3, y: 1.0, z: z + 2, yaw: Math.PI / 2, label: 'Sit at Ram Ghat Steps' });
    scene.add(g);
    addCol(x - 29, z - 36, 4.8, 4.8);
  }

  // =========================================================================
  // 4. KAMADGIRI PARIKRAMA & BHARAT MILAP
  // =========================================================================
  {
    const gx = -315;
    const gz = -48;
    const kg = new THREE.Group();
    kg.position.set(gx, groundHeightAt(gx, gz), gz);
    addTempleShikhara(kg, 0, 0, 13, 1.18, templeStone, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    addCarvedToranaGate(kg, 0, 0, 0, 15, 9.6, 0, carvedArchMat, creamMat, warmTerracotta, goldMat, marigoldMat);
    // Parikrama colonnaded pilgrim shade pavilion
    registerBox(kg, 26, 0.5, 8.5, ghatStone, 0, 0.25, -14, false);
    registerBox(kg, 26, 0.45, 8.5, tinMat, 0, 4.8, -14);
    for (const px of [-10, -3.5, 3.5, 10]) {
      const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 4.5, 10), creamMat);
      cp.position.set(px, 2.5, -11);
      kg.add(cp);
    }
    scene.add(kg);
    addCol(gx, gz + 13, 5, 5);
    shrineBellSpots.push({ x: gx, z: gz + 4, label: 'Offer Prayer at Kamadgiri Mukharvind' });

    const bx = -232;
    const bz = 145;
    const bg = new THREE.Group();
    bg.position.set(bx, groundHeightAt(bx, bz), bz);
    registerBox(bg, 21, 0.9, 21, ghatStone, 0, 0.45, 0, false);
    addTempleShikhara(bg, -2, 0.65, -2, 1.08, whiteMarble, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    scene.add(bg);
    addCol(bx - 2, bz - 2, 4.8, 4.8);
    shrineBellSpots.push({ x: bx + 6, z: bz + 6, label: 'Ring Bharat Milap Bell' });

    const topShrine = new THREE.Group();
    topShrine.position.set(-315, groundHeightAt(-315, 80, true) - 1.5, 80);
    addTempleShikhara(topShrine, 0, 0, 0, 0.82, whiteMarble, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    scene.add(topShrine);
  }

  // =========================================================================
  // 5. HANUMAN DHARA (235, 295)
  // =========================================================================
  {
    const x = 235;
    const z = 295;
    const g = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const t = i / 18;
      const sx = 226 + t * 9;
      const sz = 205 + t * 85;
      const sy = groundHeightAt(sx, sz, true);
      registerBox(g, 9.2, 2.2, 5.8, whiteMarble, sx, sy + 0.1, sz);
      registerBox(g, 0.62, 1.55, 5.8, carvedArchMat, sx - 4.4, sy + 1.4, sz, false);
      registerBox(g, 0.62, 1.55, 5.8, carvedArchMat, sx + 4.4, sy + 1.4, sz, false);
    }
    const topY = groundHeightAt(x, z, true);
    addTempleShikhara(g, x, topY - 1.0, z, 1.32, whiteMarble, warmTerracotta, goldMat, deepCrimson, marigoldMat);
    // Rocky wet cliff backing & multi-ribbon spring waterfall
    const cliffMat = new THREE.MeshStandardMaterial({ color: 0x5c4b3c, bumpMap: textures.sandstoneBump, bumpScale: 0.4, roughness: 0.94 });
    registerBox(g, 14, 28, 7, cliffMat, x - 10, topY - 13, z - 20);
    const waterMat = new THREE.MeshPhysicalMaterial({ color: 0xcbeeff, emissive: 0x0ea5e9, emissiveIntensity: 0.3, roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.88 });
    for (const off of [-1.6, 0, 1.6]) {
      const fall = new THREE.Mesh(new THREE.BoxGeometry(1.18, 25, 0.9), waterMat);
      fall.position.set(x - 10 + off, topY - 11.5, z - 16);
      fall.rotation.x = 0.25;
      g.add(fall);
    }
    const baseY = groundHeightAt(226, 202);
    addCarvedToranaGate(g, 226, baseY, 202, 12, 8.6, 0, carvedArchMat, creamMat, deepCrimson, goldMat, marigoldMat);
    scene.add(g);
    shrineBellSpots.push({ x: 226, z: 205, label: 'Pray at Hanuman Dhara Gate' });
  }

  // =========================================================================
  // 6. GANESH BAGH (410, -45)
  // =========================================================================
  {
    const x = 410;
    const z = -45;
    const y = groundHeightAt(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    registerBox(g, 68, 0.35, 56, new THREE.MeshStandardMaterial({ color: 0x7c7a52, roughness: 0.95 }), 0, 0.12, 0, false);
    addTempleShikhara(g, -12, 0.3, -4, 1.42, marathaMat, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    registerBox(g, 34, 8.8, 10.5, marathaMat, 10, 4.4, -18);
    registerBox(g, 36, 1.25, 12, creamMat, 10, 9.0, -18);
    registerBox(g, 22, 0.95, 19, ghatStone, 14, 0.48, 10, false);
    const baoliWater = new THREE.Mesh(
      new THREE.PlaneGeometry(15, 13),
      new THREE.MeshPhysicalMaterial({ color: 0x0f766e, roughness: 0.05, metalness: 0.3, clearcoat: 1.0 }),
    );
    baoliWater.rotation.x = -Math.PI / 2;
    baoliWater.position.set(14, 0.98, 10);
    g.add(baoliWater);
    scene.add(g);
    addCol(x - 12, z - 4, 6, 6);
    addCol(x + 10, z - 18, 16, 5.5);
    seats.push({ x: x + 6, y: y + 0.5, z: z + 10, yaw: Math.PI / 2, label: 'Rest at Ganesh Bagh Baoli' });
  }

  // =========================================================================
  // 7. JANAKI KUND, SPHATIK SHILA, GUPT GODAVARI & SATI ANUSUYA
  // =========================================================================
  {
    const jx = -85;
    const jz = 225;
    const jg = new THREE.Group();
    jg.position.set(jx, 0, jz);
    for (let s = 0; s < 5; s++) {
      registerBox(jg, 3.8, 1.05, 44, s < 2 ? wetGhatMat : whiteMarble, 12 - s * 2.2, RIVER_LEVEL + s * 0.42, 0, false);
    }
    registerBox(jg, 16, 1.4, 48, ghatStone, -8, 0.2, 0, false);
    addTempleShikhara(jg, -12, 0.8, -10, 0.78, whiteMarble, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    addTempleShikhara(jg, -12, 0.8, 12, 0.7, whiteMarble, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    scene.add(jg);
    seats.push({ x: jx - 2, y: 0.95, z: jz, yaw: Math.PI / 2, label: 'Sit at Janaki Kund' });

    const sx = -115;
    const sz = 385;
    const sg = new THREE.Group();
    sg.position.set(sx, groundHeightAt(sx, sz), sz);
    const shila = new THREE.Mesh(
      new THREE.DodecahedronGeometry(6.8, 2),
      new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.08 }),
    );
    shila.scale.set(1.5, 0.72, 1.15);
    shila.position.set(12, 2.0, 0);
    shila.castShadow = true;
    sg.add(shila);
    addTempleShikhara(sg, -4, 0, -6, 0.7, templeStone, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    scene.add(sg);
    addCol(sx + 12, sz, 7, 5);

    const gx = -360;
    const gz = 445;
    const gg = new THREE.Group();
    gg.position.set(gx, groundHeightAt(gx, gz), gz);
    const caveRock = new THREE.MeshStandardMaterial({ color: 0x645040, bumpMap: textures.sandstoneBump, bumpScale: 0.38, roughness: 0.94 });
    registerBox(gg, 19.5, 13, 16.5, caveRock, 0, 6.0, 10);
    const caveOpening = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 6.4, 6.5),
      new THREE.MeshStandardMaterial({ color: 0x0b0a08, roughness: 1 }),
    );
    caveOpening.position.set(0, 3.0, 3.6);
    gg.add(caveOpening);
    const caveLight = new THREE.PointLight(0x38bdf8, 2.6, 32, 1.6);
    caveLight.position.set(0, 3.2, 1.5);
    gg.add(caveLight);
    aartiGlowLights.push(caveLight);
    addCarvedToranaGate(gg, 0, 0, 1.4, 11.4, 7.6, 0, carvedArchMat, creamMat, warmTerracotta, goldMat, marigoldMat);
    scene.add(gg);
    addCol(gx, gz + 12, 9.5, 6);

    const ax = -200;
    const az = 595;
    const ag = new THREE.Group();
    ag.position.set(ax, groundHeightAt(ax, az), az);
    registerBox(ag, 40, 0.4, 36, ghatStone, 0, 0.2, 0, false);
    addTempleShikhara(ag, -6, 0.3, -4, 0.92, creamMat, carvedArchMat, goldMat, deepCrimson, marigoldMat);
    for (const [hx, hz] of [[10, -8], [10, 8]]) {
      registerBox(ag, 8.8, 3.8, 7.8, creamMat, hx, 2.1, hz);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.4, 4), warmTerracotta);
      rf.position.set(hx, 5.5, hz);
      rf.rotation.y = Math.PI / 4;
      ag.add(rf);
    }
    scene.add(ag);
    addCol(ax - 6, az - 4, 4, 4);
    addCol(ax + 10, az - 8, 4.5, 4);
    addCol(ax + 10, az + 8, 4.5, 4);
    shrineBellSpots.push({ x: ax - 6, z: az + 4, label: 'Offer Respects at Sati Anusuya Ashram' });
  }

  // =========================================================================
  // 8. REALISTIC CIVIC LANDMARKS
  // =========================================================================
  {
    const px = 155; const pz = -308;
    const pg = new THREE.Group(); pg.position.set(px, groundHeightAt(px, pz), pz);
    const policeMat = new THREE.MeshStandardMaterial({ map: textures.civicPoliceTex, bumpMap: textures.buildingBump, bumpScale: 0.16, roughness: 0.76 });
    registerBox(pg, 26, 8.2, 13.5, policeMat, 0, 4.1, 0);
    registerBox(pg, 27, 0.9, 14.4, new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.55 }), 0, 8.4, 0);
    registerBox(pg, 27.2, 0.5, 14.6, deepCrimson, 0, 9.0, 0);
    // Boundary wall & entrance gate posts
    registerBox(pg, 11, 1.8, 0.6, creamMat, -8.5, 0.9, 9.8);
    registerBox(pg, 11, 1.8, 0.6, creamMat, 8.5, 0.9, 9.8);
    addSign(pg, textures.policeSign, 14.5, 3.6, 0, 6.4, 6.85, 0);
    addRooftopDetails(pg, 26, 8.2, 13.5, 2);
    scene.add(pg); addCol(px, pz, 13, 6.8);

    const hx = 90; const hz = -224;
    const hg = new THREE.Group(); hg.position.set(hx, groundHeightAt(hx, hz), hz);
    const hospMat = new THREE.MeshStandardMaterial({ map: textures.civicHospitalTex, bumpMap: textures.buildingBump, bumpScale: 0.16, roughness: 0.75 });
    registerBox(hg, 32, 11.2, 14.5, hospMat, 0, 5.6, 0);
    registerBox(hg, 33, 0.95, 15.2, deepCrimson, 0, 11.4, 0);
    registerBox(hg, 10, 0.5, 4.8, creamMat, 0, 4.8, 9.2);
    addSign(hg, textures.hospitalSign, 15.5, 3.6, 0, 8.6, 7.38, 0);
    addRooftopDetails(hg, 32, 11.2, 14.5, 1);
    scene.add(hg); addCol(hx, hz, 16, 7.3);

    const cx = 295; const cz = -168;
    const cg = new THREE.Group(); cg.position.set(cx, groundHeightAt(cx, cz), cz);
    const colMat = new THREE.MeshStandardMaterial({ map: textures.civicCollegeTex, bumpMap: textures.sandstoneBump, bumpScale: 0.18, roughness: 0.8 });
    registerBox(cg, 38, 9.2, 12.5, colMat, 0, 4.6, 0);
    registerBox(cg, 39, 1.1, 13.4, creamMat, 0, 9.4, 0);
    addSign(cg, textures.collegeSign, 15, 3.6, 0, 6.8, -6.4, Math.PI);
    addRooftopDetails(cg, 38, 9.2, 12.5, 3);
    scene.add(cg); addCol(cx, cz, 19, 6.3);

    const fx = 148; const fz = -152;
    const fg = new THREE.Group(); fg.position.set(fx, groundHeightAt(fx, fz), fz);
    registerBox(fg, 23, 0.65, 17, new THREE.MeshStandardMaterial({ color: 0x525a66, roughness: 0.9 }), 0, 0.2, 0, false);
    registerBox(fg, 21, 1.1, 15, new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.45 }), 0, 6.5, 0);
    registerBox(fg, 21.4, 0.55, 15.4, new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.42 }), 0, 7.25, 0);
    for (const [qx, qz] of [[-7.2, -4.2], [7.2, -4.2], [-7.2, 4.2], [7.2, 4.2]]) registerBox(fg, 0.72, 6.1, 0.72, creamMat, qx, 3.05, qz);
    for (const ix of [-3.5, 3.5]) registerBox(fg, 1.15, 1.95, 0.78, creamMat, ix, 1.15, 0);
    addSign(fg, textures.petrolSign, 14.5, 3.2, 0, 6.55, 7.62, 0);
    scene.add(fg); addCol(fx - 3.5, fz, 0.8, 0.8); addCol(fx + 3.5, fz, 0.8, 0.8);
  }

  // =========================================================================
  // 9. DENSE, AUTHENTIC KARWI MARKET, SITAPUR & STREET-LIFE CORRIDORS
  // =========================================================================
  const addShopBlock = (
    bx: number,
    bz: number,
    w: number,
    h: number,
    d: number,
    rotY: number,
    facadeIdx: number,
    signIdx: number,
    hasChai = false,
  ) => {
    const by = groundHeightAt(bx, bz);
    if (by < RIVER_LEVEL + 0.6) return;
    const g = new THREE.Group();
    g.position.set(bx, by, bz);
    g.rotation.y = rotY;

    // Ground stone plinth step
    registerBox(g, w + 0.6, 0.42, d + 1.1, ghatStone, 0, 0.21, 0.4, false);
    // Main textured multi-story building
    registerBox(g, w, h, d, facades[facadeIdx % facades.length], 0, h * 0.5, 0);
    // Flat parapet rooftop terrace & coping wall
    registerBox(g, w + 0.6, 0.95, d + 0.6, creamMat, 0, h + 0.48, 0);
    // Projecting first-floor balcony slab with vertical iron balusters
    const balW = w * 0.74;
    const balY = h * 0.56;
    registerBox(g, balW, 0.26, 1.8, creamMat, 0, balY, d * 0.5 + 0.85);
    registerBox(g, balW, 0.08, 0.1, ironMat, 0, balY + 1.02, d * 0.5 + 1.68, false);
    for (let px = -balW * 0.45; px <= balW * 0.45; px += 1.45) {
      registerBox(g, 0.07, 0.95, 0.07, ironMat, px, balY + 0.52, d * 0.5 + 1.68, false);
    }
    // Striped canvas or corrugated tin shop awning with support brackets
    const awMat = signIdx % 3 === 0 ? awningRedMat : signIdx % 3 === 1 ? awningTealMat : tinMat;
    const aw = registerBox(g, w * 0.92, 0.16, 2.55, awMat, 0, 3.68, d * 0.5 + 1.18);
    aw.rotation.x = 0.19;
    // Glowing bilingual Hindi Shop Signboard
    addSign(g, textures.shopSigns[signIdx % textures.shopSigns.length], Math.min(w * 0.88, 11.4), 2.55, 0, 4.95, d * 0.5 + 0.2, 0);
    // Sintex water tank & DTH satellite dish
    addRooftopDetails(g, w, h, d, signIdx);

    scene.add(g);
    const cos = Math.abs(Math.cos(rotY));
    const sin = Math.abs(Math.sin(rotY));
    addCol(bx, bz, (w * cos + d * sin) * 0.5, (w * sin + d * cos) * 0.5);

    if (hasChai) {
      const fx = Math.sin(rotY);
      const fz = Math.cos(rotY);
      addChaiStall(scene, bx + fx * (d * 0.5 + 3.2), by, bz + fz * (d * 0.5 + 3.2), rotY, woodMat, tinMat, goldMat, ironMat, diyaMat);
      chaiSpots.push({
        x: bx + fx * (d * 0.5 + 3.5),
        z: bz + fz * (d * 0.5 + 3.5),
        label: 'Drink Masala Chai (₹20 · +Health)',
      });
    }
  };

  // Karwi Main Market — dense bustling commercial street corridor
  addShopBlock(206, -308, 14, 10.6, 11, 0.22, 2, 7, false);
  addShopBlock(222, -304, 14, 11.8, 11, 0.2, 0, 0, false);
  addShopBlock(242, -308, 13, 9.8, 11, 0.1, 1, 1, true);
  addShopBlock(266, -304, 15, 13.0, 11, -0.1, 4, 2, false);
  addShopBlock(286, -296, 13, 10.6, 11, -0.35, 3, 3, false);
  addShopBlock(304, -284, 14, 11.4, 11, -0.5, 2, 5, false);
  addShopBlock(218, -250, 14, 10.6, 10, Math.PI - 0.15, 1, 4, false);
  addShopBlock(238, -246, 14, 13.4, 11, Math.PI, 0, 5, false);
  addShopBlock(268, -252, 15, 10.0, 10, Math.PI + 0.2, 2, 6, true);
  addShopBlock(292, -264, 13, 11.2, 10, -Math.PI * 0.6, 4, 7, false);
  addShopBlock(312, -250, 16, 13.4, 12, Math.PI * 0.5, 1, 2);
  addShopBlock(336, -268, 14, 11.0, 10, -0.45, 3, 4);
  addShopBlock(365, -285, 15, 11.2, 11, -0.5, 0, 5);
  addShopBlock(388, -322, 14, 10.8, 11, -0.4, 2, 1);
  addShopBlock(192, -210, 14, 10.4, 11, 0.8, 2, 6);
  addShopBlock(186, -335, 14, 11.6, 10, 0.1, 3, 3);
  addShopBlock(365, -358, 14, 10.8, 11, -0.2, 4, 0);

  // Market street-life pushcarts (safely on sidewalks/plazas)
  [[234, -295, 0.1], [278, -292, -0.2], [252, -258, 3.0], [348, -328, -0.35]].forEach(([cx, cz, cr], idx) => {
    addFruitCart(scene, cx, groundHeightAt(cx, cz), cz, cr, woodMat, ironMat, idx % 2 === 0 ? awningRedMat : awningTealMat);
  });

  // Overhead Indian power poles & sagging wire spans across Karwi Market
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x16181c });
  const poleCoords: Array<[number, number]> = [[214, -292], [248, -292], [282, -286], [312, -276]];
  const poleTops: Array<[number, number, number]> = [];
  poleCoords.forEach(([px, pz]) => {
    const py = groundHeightAt(px, pz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 8.6, 8), ironMat);
    pole.position.set(px, py + 4.3, pz);
    scene.add(pole);
    registerBox(scene, 1.5, 0.1, 0.1, ironMat, px, py + 8.1, pz, false);
    poleTops.push([px, py + 8.1, pz]);
  });
  for (let i = 0; i < poleTops.length - 1; i++) {
    addPowerSpan(scene, poleTops[i], poleTops[i + 1], wireMat);
  }

  // Sitapur Town
  addShopBlock(-12, -96, 14, 10.4, 11, Math.PI, 0, 0, false);
  addShopBlock(8, -94, 13, 12.0, 10, Math.PI - 0.1, 1, 1, true);
  addShopBlock(-26, -158, 15, 12.4, 12, 0.1, 4, 6, false);
  addShopBlock(-4, -162, 14, 11.2, 11, 0.05, 2, 3, false);
  addShopBlock(22, -168, 15, 10.8, 11, -0.2, 3, 4, false);
  addFruitCart(scene, -4, groundHeightAt(-4, -108), -108, 0.25, woodMat, ironMat, awningRedMat);

  // Pahadi Village Bundelkhand rural homes with verandahs & tiled roofs
  const mudWall = new THREE.MeshStandardMaterial({ color: 0xb79066, bumpMap: textures.terrainBump, bumpScale: 0.24, roughness: 0.94 });
  const tileRoof = new THREE.MeshStandardMaterial({ color: 0x933318, bumpMap: textures.sandstoneBump, bumpScale: 0.28, roughness: 0.88 });
  [[452, 212, 0.3], [474, 224, -0.2], [496, 208, 0.8], [492, 168, -0.7], [452, 162, 1.2], [432, 196, -1.1]].forEach(([vx, vz, vr]) => {
    const vg = new THREE.Group();
    vg.position.set(vx, groundHeightAt(vx, vz), vz);
    vg.rotation.y = vr;
    registerBox(vg, 8.6, 3.6, 6.6, mudWall, 0, 1.8, 0);
    registerBox(vg, 1.4, 2.2, 0.25, woodMat, 0, 1.1, 3.35, false);
    // Verandah wood posts
    for (const px of [-3.4, 3.4]) {
      registerBox(vg, 0.22, 3.1, 0.22, woodMat, px, 1.55, 4.4, false);
    }
    const rf = new THREE.Mesh(new THREE.ConeGeometry(6.9, 3.1, 4), tileRoof);
    rf.rotation.y = Math.PI / 4;
    rf.position.set(0, 5.05, 0.2);
    rf.castShadow = true;
    vg.add(rf);
    scene.add(vg);
    addCol(vx, vz, 4.3, 3.5);
  });

  // Grand Carved Bedi Pulia Welcome Gate (replaces plain orange arch!)
  addCarvedToranaGate(scene, 115, groundHeightAt(115, -45), -45, 22, 9.8, 0, carvedArchMat, creamMat, warmTerracotta, goldMat, marigoldMat);

  return {
    colliders,
    seats,
    diyaMats,
    windowEmissiveMats,
    trainGroup: createdTrainGroup!,
    aartiGlowLights,
    shrineBellSpots,
    chaiSpots,
    petrolSpot: { x: 148, z: -152 },
  };
}
