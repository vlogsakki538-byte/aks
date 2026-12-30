import * as THREE from 'three';
import { VEHICLE_SPECS, VehicleType } from '../types';
import { ProceduralTexturePack } from '../textures';

export interface VehicleRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  frontWheelPivots: THREE.Object3D[];
  headlightMats: THREE.MeshStandardMaterial[];
  taillightMats: THREE.MeshStandardMaterial[];
  beaconRed?: THREE.MeshStandardMaterial;
  beaconBlue?: THREE.MeshStandardMaterial;
  type: VehicleType;
}

const TIRE_MAT = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.92, metalness: 0.04 });
const ALLOY_MAT = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.2, metalness: 0.92 });
const CHROME_MAT = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.1, metalness: 0.98 });
const DARK_TRIM = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.72, metalness: 0.18 });
const INTERIOR_MAT = new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.9 });
const GLASS_MAT = new THREE.MeshPhysicalMaterial({
  color: 0x14202c,
  roughness: 0.05,
  metalness: 0.18,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03,
  reflectivity: 1.0,
  transparent: true,
  opacity: 0.78,
});

function createAlloyWheel(radius: number, width: number, spokes = 5, chrome = false): THREE.Group {
  const w = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), TIRE_MAT);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  w.add(tire);
  // Rounded tire shoulder rings
  const shGeo = new THREE.TorusGeometry(radius * 0.93, width * 0.14, 8, 22);
  shGeo.rotateY(Math.PI / 2);
  const shL = new THREE.Mesh(shGeo, TIRE_MAT);
  shL.position.x = -width * 0.4;
  const shR = shL.clone();
  shR.position.x = width * 0.4;
  w.add(shL, shR);

  // Recessed rim barrel
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, width * 0.92, 18),
    DARK_TRIM,
  );
  rim.rotation.z = Math.PI / 2;
  w.add(rim);

  // Alloy spokes
  const spokeMat = chrome ? CHROME_MAT : ALLOY_MAT;
  const outerLip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.65, radius * 0.055, 8, 20), spokeMat);
  outerLip.rotateY(Math.PI / 2);
  const lipL = outerLip.clone();
  lipL.position.x = -width * 0.45;
  const lipR = outerLip.clone();
  lipR.position.x = width * 0.45;
  w.add(lipL, lipR);

  for (let i = 0; i < spokes; i++) {
    const ang = (i / spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(width + 0.015, radius * 0.11, radius * 1.24), spokeMat);
    sp.rotation.x = ang;
    w.add(sp);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.04, 12), chrome ? CHROME_MAT : DARK_TRIM);
  hub.rotation.z = Math.PI / 2;
  w.add(hub);
  return w;
}

/**
 * Helper: creates a smooth beveled side-profile extruded chassis oriented along +Z.
 * Profile points are in [z, y] coordinates where +z is front.
 */
function extrudeSideProfile(
  pts: Array<[number, number]>,
  width: number,
  mat: THREE.Material,
  bevel = 0.08,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  // Center width on X and rotate so shape X maps to +Z (forward!)
  geo.translate(0, 0, -(width - bevel * 2) * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  cast = true,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Sculpted GTA 5-inspired Indian vehicle fleet with glossy clearcoat paint,
 * curved ExtrudeGeometry bodywork, alloy spoked wheels, side mirrors, interior
 * cabins, glowing LED headlights, chrome trim, and UP 96 license plates.
 */
export function buildVehicleModel(
  type: VehicleType,
  textures: ProceduralTexturePack,
  customColor?: number,
): VehicleRig {
  const spec = VEHICLE_SPECS[type];
  const color = customColor ?? spec.defaultColor;

  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const wheels: THREE.Object3D[] = [];
  const frontWheelPivots: THREE.Object3D[] = [];
  const headlightMats: THREE.MeshStandardMaterial[] = [];
  const taillightMats: THREE.MeshStandardMaterial[] = [];

  const paintMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.22,
    metalness: type === 'bus' || type === 'auto' || type === 'e_rickshaw' ? 0.35 : 0.78,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe8a3,
    emissiveIntensity: 0.35,
    roughness: 0.1,
  });
  headlightMats.push(headMat);

  const tailMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    emissive: 0xef4444,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  taillightMats.push(tailMat);

  const plateMat = new THREE.MeshStandardMaterial({ map: textures.licensePlate, roughness: 0.4 });

  // Grounded radial contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.width * 1.48, spec.length * 1.28),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const addWheelAt = (x: number, y: number, z: number, r: number, w: number, isFront: boolean, spokes = 5, chrome = false) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    const wheel = createAlloyWheel(r, w, spokes, chrome);
    pivot.add(wheel);
    group.add(pivot);
    wheels.push(wheel);
    if (isFront) frontWheelPivots.push(pivot);
  };

  const addPlates = (yFront: number, zFront: number, yRear: number, zRear: number, w = 0.46) => {
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.25), plateMat);
    pf.position.set(0, yFront, zFront);
    bodyGroup.add(pf);
    const pr = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.25), plateMat);
    pr.position.set(0, yRear, zRear);
    pr.rotation.y = Math.PI;
    bodyGroup.add(pr);
  };

  let beaconRed: THREE.MeshStandardMaterial | undefined;
  let beaconBlue: THREE.MeshStandardMaterial | undefined;

  if (type === 'royal_enfield' || type === 'sports_bike') {
    const isBullet = type === 'royal_enfield';
    const wr = isBullet ? 0.34 : 0.31;
    addWheelAt(0, wr, 0.74, wr, 0.13, true, isBullet ? 10 : 6, isBullet);
    addWheelAt(0, wr, -0.74, wr, 0.15, false, isBullet ? 10 : 6, isBullet);

    // Curved mudguards hugging front & rear wheels
    const guardF = addPart(bodyGroup, new THREE.TorusGeometry(wr + 0.04, 0.055, 8, 14, Math.PI * 0.8), paintMat, 0, wr, 0.74);
    guardF.rotation.y = Math.PI / 2;
    guardF.rotation.z = Math.PI * 0.1;
    const guardR = addPart(bodyGroup, new THREE.TorusGeometry(wr + 0.045, 0.065, 8, 14, Math.PI * 0.72), paintMat, 0, wr, -0.74);
    guardR.rotation.y = Math.PI / 2;
    guardR.rotation.z = Math.PI * 0.16;

    // Chrome engine block + cylinder cooling fins
    addPart(bodyGroup, new THREE.CylinderGeometry(0.14, 0.16, 0.36, 12), isBullet ? CHROME_MAT : DARK_TRIM, 0, 0.44, 0.06);
    addPart(bodyGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.28, 10), isBullet ? ALLOY_MAT : DARK_TRIM, 0, 0.64, 0.12);

    // Teardrop sculpted fuel tank
    const tank = addPart(bodyGroup, new THREE.CapsuleGeometry(0.16, 0.38, 8, 14), paintMat, 0, 0.86, 0.18);
    tank.rotation.x = Math.PI / 2 - 0.12;
    tank.scale.set(1.05, 1.0, 0.82);

    // Contoured leather saddle seat
    const seat = addPart(bodyGroup, new THREE.CapsuleGeometry(0.12, 0.48, 8, 12), DARK_TRIM, 0, 0.76, -0.34);
    seat.rotation.x = Math.PI / 2;
    seat.scale.set(1.15, 1.0, 0.48);

    // Long Royal Enfield chrome peashooter exhaust
    const exh = addPart(bodyGroup, new THREE.CylinderGeometry(0.038, 0.052, 1.15, 12), isBullet ? CHROME_MAT : ALLOY_MAT, 0.19, 0.34, -0.28);
    exh.rotation.x = Math.PI / 2;

    // Front telescopic forks
    for (const side of [-1, 1]) {
      const f = addPart(bodyGroup, new THREE.CylinderGeometry(0.024, 0.024, 0.72, 10), CHROME_MAT, side * 0.11, 0.68, 0.62);
      f.rotation.x = 0.28;
      // Mirrors
      const stalk = addPart(bodyGroup, new THREE.CylinderGeometry(0.01, 0.01, 0.18, 6), CHROME_MAT, side * 0.32, 1.12, 0.46);
      stalk.rotation.z = side * -0.45;
      addPart(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 10), CHROME_MAT, side * 0.36, 1.19, 0.46);
    }
    // Curved handlebar
    const bar = addPart(bodyGroup, new THREE.CylinderGeometry(0.02, 0.02, 0.74, 8), isBullet ? CHROME_MAT : DARK_TRIM, 0, 1.04, 0.47);
    bar.rotation.z = Math.PI / 2;

    if (!isBullet) {
      // Sculpted sports bike aerodynamic fairing + smoked windscreen
      const fairing = extrudeSideProfile(
        [[0.2, 0.65], [0.76, 0.72], [0.85, 0.96], [0.46, 1.14], [0.22, 0.92]],
        0.44,
        paintMat,
        0.04,
      );
      bodyGroup.add(fairing);
      const visor = addPart(bodyGroup, new THREE.CapsuleGeometry(0.14, 0.18, 8, 12), GLASS_MAT, 0, 1.15, 0.56);
      visor.rotation.x = -0.62;
    } else {
      const nacelle = addPart(bodyGroup, new THREE.CylinderGeometry(0.12, 0.11, 0.22, 14), CHROME_MAT, 0, 0.92, 0.65);
      nacelle.rotation.x = Math.PI / 2;
    }

    // Headlight & tail light
    addPart(bodyGroup, new THREE.SphereGeometry(0.095, 12, 10), headMat, 0, 0.92, 0.77, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.16, 0.075, 0.06), tailMat, 0, 0.73, -0.84, false);
    addPlates(0.55, 0.88, 0.58, -0.96, 0.24);
  } else if (type === 'auto') {
    const wr = 0.25;
    addWheelAt(0, wr, 0.98, wr, 0.16, true, 5);
    addWheelAt(-0.62, wr, -0.68, wr, 0.16, false, 5);
    addWheelAt(0.62, wr, -0.68, wr, 0.16, false, 5);

    const yellowMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.2, clearcoat: 0.7 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1a1917, roughness: 0.92 });

    // Sculpted Bajaj RE Auto-Rickshaw green lower tub + yellow upper belt
    const lower = extrudeSideProfile(
      [[-1.08, 0.28], [1.26, 0.28], [1.3, 0.82], [0.96, 0.96], [0.58, 0.94], [0.52, 0.44], [-0.26, 0.44], [-0.3, 0.86], [-1.06, 0.88]],
      1.32,
      paintMat,
      0.06,
    );
    bodyGroup.add(lower);
    const upper = extrudeSideProfile(
      [[-1.06, 0.88], [-0.28, 0.86], [-0.28, 1.06], [-1.06, 1.06]],
      1.32,
      yellowMat,
      0.04,
    );
    bodyGroup.add(upper);
    // Curved front windscreen apron
    addPart(bodyGroup, new THREE.BoxGeometry(1.12, 0.52, 0.06), GLASS_MAT, 0, 1.32, 0.76);
    addPart(bodyGroup, new THREE.BoxGeometry(1.18, 0.09, 0.12), yellowMat, 0, 1.02, 0.8);
    // Curved canvas hood canopy
    const hood = addPart(bodyGroup, new THREE.CapsuleGeometry(0.62, 1.15, 8, 14), canopyMat, 0, 1.62, -0.14);
    hood.rotation.x = Math.PI / 2;
    hood.scale.set(1.06, 1.0, 0.28);
    // Support tubular bars
    for (const [px, pz] of [[-0.56, 0.72], [0.56, 0.72], [-0.58, -0.98], [0.58, -0.98]]) {
      addPart(bodyGroup, new THREE.CylinderGeometry(0.025, 0.025, 0.68, 8), yellowMat, px, 1.32, pz);
    }
    // Passenger seat cushion
    addPart(bodyGroup, new THREE.BoxGeometry(1.1, 0.2, 0.44), INTERIOR_MAT, 0, 0.68, -0.62);
    // Headlights & taillights
    addPart(bodyGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), headMat, 0, 0.76, 1.31, false).rotation.x = Math.PI / 2;
    addPart(bodyGroup, new THREE.BoxGeometry(0.18, 0.1, 0.05), tailMat, -0.46, 0.66, -1.1, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.18, 0.1, 0.05), tailMat, 0.46, 0.66, -1.1, false);
    addPlates(0.46, 1.32, 0.46, -1.12, 0.34);
  } else if (type === 'e_rickshaw') {
    const wr = 0.22;
    addWheelAt(0, wr, 1.04, wr, 0.11, true, 6);
    addWheelAt(-0.56, wr, -0.82, wr, 0.12, false, 6);
    addWheelAt(0.56, wr, -0.82, wr, 0.12, false, 6);

    const roofMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.36, metalness: 0.25 });
    const base = extrudeSideProfile(
      [[-1.22, 0.26], [1.18, 0.26], [1.2, 0.88], [0.76, 0.92], [0.68, 0.42], [-1.22, 0.42]],
      1.18,
      paintMat,
      0.04,
    );
    bodyGroup.add(base);
    // Open-air steel frame + facing benches
    addPart(bodyGroup, new THREE.BoxGeometry(0.28, 0.16, 1.24), INTERIOR_MAT, -0.42, 0.66, -0.52);
    addPart(bodyGroup, new THREE.BoxGeometry(0.28, 0.16, 1.24), INTERIOR_MAT, 0.42, 0.66, -0.52);
    for (const [px, pz] of [[-0.52, 0.82], [0.52, 0.82], [-0.52, -1.14], [0.52, -1.14]]) {
      addPart(bodyGroup, new THREE.CylinderGeometry(0.02, 0.02, 1.15, 8), CHROME_MAT, px, 1.22, pz);
    }
    addPart(bodyGroup, new THREE.BoxGeometry(1.24, 0.08, 2.38), roofMat, 0, 1.78, -0.14);
    addPart(bodyGroup, new THREE.BoxGeometry(0.96, 0.48, 0.05), GLASS_MAT, 0, 1.28, 0.8);
    addPart(bodyGroup, new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), headMat, 0, 0.72, 1.2, false).rotation.x = Math.PI / 2;
    addPart(bodyGroup, new THREE.BoxGeometry(0.16, 0.08, 0.04), tailMat, -0.44, 0.56, -1.24, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.16, 0.08, 0.04), tailMat, 0.44, 0.56, -1.24, false);
  } else if (type === 'bus') {
    const wr = 0.5;
    addWheelAt(-1.14, wr, 2.95, wr, 0.3, true, 6);
    addWheelAt(1.14, wr, 2.95, wr, 0.3, true, 6);
    addWheelAt(-1.14, wr, -2.65, wr, 0.34, false, 6);
    addWheelAt(1.14, wr, -2.65, wr, 0.34, false, 6);

    const creamMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe3, roughness: 0.34, clearcoat: 0.7 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.2 });

    // Sculpted beveled bus shell
    const lowerShell = extrudeSideProfile(
      [[-4.65, 0.56], [4.62, 0.56], [4.68, 1.56], [-4.65, 1.56]],
      2.52,
      paintMat,
      0.08,
    );
    bodyGroup.add(lowerShell);
    const upperShell = extrudeSideProfile(
      [[-4.62, 1.56], [4.62, 1.56], [4.48, 2.94], [-4.52, 2.94]],
      2.48,
      creamMat,
      0.1,
    );
    bodyGroup.add(upperShell);

    addPart(bodyGroup, new THREE.BoxGeometry(2.54, 0.24, 9.26), stripeMat, 0, 1.58, 0);
    // Deep reflective window ribbon
    addPart(bodyGroup, new THREE.BoxGeometry(2.52, 0.72, 8.2), GLASS_MAT, 0, 2.24, -0.1, false);
    addPart(bodyGroup, new THREE.BoxGeometry(2.24, 0.94, 0.08), GLASS_MAT, 0, 2.2, 4.6, false);
    // Glowing UP Roadways destination LED header
    addPart(
      bodyGroup,
      new THREE.BoxGeometry(1.75, 0.24, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0xf59e0b, emissiveIntensity: 0.85 }),
      0,
      2.76,
      4.56,
      false,
    );
    // Roof luggage rails + bumpers + mirrors
    addPart(bodyGroup, new THREE.BoxGeometry(2.1, 0.14, 5.2), DARK_TRIM, 0, 3.04, -0.4);
    addPart(bodyGroup, new THREE.BoxGeometry(2.56, 0.24, 0.28), DARK_TRIM, 0, 0.64, 4.64);
    for (const side of [-1, 1]) {
      addPart(bodyGroup, new THREE.BoxGeometry(0.14, 0.34, 0.16), DARK_TRIM, side * 1.38, 2.15, 4.4);
    }
    addPart(bodyGroup, new THREE.BoxGeometry(0.36, 0.18, 0.06), headMat, -0.88, 0.92, 4.65, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.36, 0.18, 0.06), headMat, 0.88, 0.92, 4.65, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.3, 0.16, 0.06), tailMat, -0.92, 0.95, -4.68, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.3, 0.16, 0.06), tailMat, 0.92, 0.95, -4.68, false);
    addPlates(0.7, 4.79, 0.72, -4.74, 0.56);
  } else if (type === 'truck') {
    const wr = 0.52;
    addWheelAt(-1.12, wr, 2.55, wr, 0.32, true, 6);
    addWheelAt(1.12, wr, 2.55, wr, 0.32, true, 6);
    addWheelAt(-1.12, wr, -1.65, wr, 0.36, false, 6);
    addWheelAt(1.12, wr, -1.65, wr, 0.36, false, 6);
    addWheelAt(-1.12, wr, -2.95, wr, 0.36, false, 6);
    addWheelAt(1.12, wr, -2.95, wr, 0.36, false, 6);

    const cabYellow = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.35, clearcoat: 0.65 });
    const tarpMat = new THREE.MeshStandardMaterial({ color: 0x3b4836, roughness: 0.95 });
    const artMat = new THREE.MeshStandardMaterial({ map: textures.truckArt, roughness: 0.45 });

    // Steel chassis + side fuel tank
    addPart(bodyGroup, new THREE.BoxGeometry(1.85, 0.28, 8.1), DARK_TRIM, 0, 0.68, -0.1);
    addPart(bodyGroup, new THREE.CylinderGeometry(0.28, 0.28, 1.3, 12), ALLOY_MAT, 1.02, 0.72, 0.8).rotation.x = Math.PI / 2;

    // Beveled sculpted Tata cab profile
    const cab = extrudeSideProfile(
      [[1.55, 0.78], [3.76, 0.78], [3.78, 1.65], [3.55, 2.68], [2.42, 2.86], [1.55, 2.68]],
      2.4,
      paintMat,
      0.08,
    );
    bodyGroup.add(cab);
    addPart(bodyGroup, new THREE.BoxGeometry(2.44, 0.28, 2.18), cabYellow, 0, 2.48, 2.62);
    addPart(bodyGroup, new THREE.BoxGeometry(2.08, 0.68, 0.08), GLASS_MAT, 0, 2.02, 3.74, false);
    // Side mirrors
    for (const side of [-1, 1]) {
      addPart(bodyGroup, new THREE.BoxGeometry(0.14, 0.42, 0.14), DARK_TRIM, side * 1.36, 2.04, 3.45);
    }
    // Wooden cargo body & rounded tarpaulin cover
    addPart(bodyGroup, new THREE.BoxGeometry(2.48, 1.28, 5.75), cabYellow, 0, 1.48, -1.35);
    const tarp = addPart(bodyGroup, new THREE.CapsuleGeometry(1.2, 4.4, 8, 14), tarpMat, 0, 2.52, -1.35);
    tarp.rotation.x = Math.PI / 2;
    tarp.scale.set(1.02, 1.0, 0.56);

    const backArt = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.18), artMat);
    backArt.position.set(0, 1.48, -4.24);
    backArt.rotation.y = Math.PI;
    bodyGroup.add(backArt);

    addPart(bodyGroup, new THREE.BoxGeometry(2.48, 0.24, 0.28), CHROME_MAT, 0, 0.72, 3.82);
    addPart(bodyGroup, new THREE.BoxGeometry(0.3, 0.18, 0.06), headMat, -0.84, 1.05, 3.81, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.3, 0.18, 0.06), headMat, 0.84, 1.05, 3.81, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.28, 0.14, 0.06), tailMat, -0.92, 0.92, -4.25, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.28, 0.14, 0.06), tailMat, 0.92, 0.92, -4.25, false);
    addPlates(0.72, 3.97, 0.76, -4.26, 0.56);
  } else {
    // Sculpted GTA-grade Cars & Iconic Indian SUVs (Dzire Sedan, Scorpio-N, Thar 4x4, Bolero, UP Police)
    const isSuv = type === 'scorpio' || type === 'thar' || type === 'bolero' || type === 'police';
    const isThar = type === 'thar';
    const isPolice = type === 'police';
    const wr = isSuv ? 0.39 : 0.33;
    const hw = spec.width * 0.45;
    const wb = spec.length * 0.31;

    addWheelAt(-hw, wr, wb, wr, isSuv ? 0.27 : 0.22, true, isSuv ? 6 : 5);
    addWheelAt(hw, wr, wb, wr, isSuv ? 0.27 : 0.22, true, isSuv ? 6 : 5);
    addWheelAt(-hw, wr, -wb, wr, isSuv ? 0.27 : 0.22, false, isSuv ? 6 : 5);
    addWheelAt(hw, wr, -wb, wr, isSuv ? 0.27 : 0.22, false, isSuv ? 6 : 5);

    const hl = spec.length * 0.49;

    // Beveled sculpted automotive side-profile silhouette!
    let profile: Array<[number, number]>;
    if (isThar) {
      profile = [
        [-hl, 0.48], [hl, 0.48], [hl, 1.06], [0.65, 1.12],
        [0.52, 1.18], [-hl, 1.18],
      ];
    } else if (isSuv) {
      profile = [
        [-hl, 0.46], [hl, 0.46], [hl - 0.08, 1.12], [1.05, 1.2],
        [0.42, 1.84], [-hl + 0.16, 1.84], [-hl, 1.28],
      ];
    } else {
      // Sleek modern Dzire sedan fastback contour
      profile = [
        [-hl, 0.34], [hl, 0.34], [hl - 0.12, 0.84], [1.02, 0.94],
        [0.36, 1.46], [-0.95, 1.46], [-1.52, 0.98], [-hl, 0.86],
      ];
    }

    const bodyShell = extrudeSideProfile(profile, spec.width * 0.96, paintMat, 0.08);
    bodyGroup.add(bodyShell);

    // Thar distinct hardtop cabin shell + fender flares
    if (isThar) {
      const hardtop = extrudeSideProfile(
        [[-hl + 0.06, 1.16], [0.5, 1.16], [0.38, 1.86], [-hl + 0.06, 1.86]],
        spec.width * 0.88,
        DARK_TRIM,
        0.06,
      );
      bodyGroup.add(hardtop);
    }

    // Reflective tinted cabin glass (front/rear/side)
    const cabGlassY = isSuv ? 1.48 : 1.18;
    const cabGlassL = isThar ? 1.85 : isSuv ? spec.length * 0.54 : 1.78;
    const cabGlassZ = isThar ? -0.58 : isSuv ? -0.45 : -0.26;
    addPart(bodyGroup, new THREE.BoxGeometry(spec.width * 0.89, isSuv ? 0.48 : 0.38, cabGlassL), GLASS_MAT, 0, cabGlassY, cabGlassZ, false);
    addPart(bodyGroup, new THREE.BoxGeometry(spec.width * 0.78, isSuv ? 0.48 : 0.38, cabGlassL + 0.25), GLASS_MAT, 0, cabGlassY, cabGlassZ, false);

    // Side wing mirrors & chrome door handles
    for (const side of [-1, 1]) {
      const mirrorY = isSuv ? 1.24 : 0.98;
      const mirrorZ = isSuv ? 0.72 : 0.55;
      addPart(bodyGroup, new THREE.BoxGeometry(0.18, 0.11, 0.14), paintMat, side * (spec.width * 0.53), mirrorY, mirrorZ);
      addPart(bodyGroup, new THREE.BoxGeometry(0.04, 0.05, 0.18), CHROME_MAT, side * (spec.width * 0.49), isSuv ? 1.05 : 0.82, 0.05, false);
    }

    // Sculpted chrome grille slats
    const grillY = isSuv ? 0.88 : 0.66;
    addPart(bodyGroup, new THREE.BoxGeometry(spec.width * 0.54, isSuv ? 0.32 : 0.2, 0.08), DARK_TRIM, 0, grillY, hl + 0.04);
    if (isThar || type === 'scorpio') {
      const slots = isThar ? 7 : 6;
      for (let s = 0; s < slots; s++) {
        const sx = -spec.width * 0.22 + (s / (slots - 1)) * spec.width * 0.44;
        addPart(bodyGroup, new THREE.BoxGeometry(0.032, isSuv ? 0.28 : 0.16, 0.1), isThar ? DARK_TRIM : CHROME_MAT, sx, grillY, hl + 0.06, false);
      }
    }

    // Muscular bumpers & skid plate
    addPart(bodyGroup, new THREE.BoxGeometry(spec.width * 1.0, 0.2, 0.22), DARK_TRIM, 0, wr + 0.06, hl + 0.02);
    addPart(bodyGroup, new THREE.BoxGeometry(spec.width * 1.0, 0.2, 0.22), DARK_TRIM, 0, wr + 0.06, -hl - 0.02);

    // Spare wheel on SUV tailgate
    if (isThar || type === 'bolero' || isPolice) {
      const spare = createAlloyWheel(wr * 0.86, 0.22, 5);
      spare.rotation.y = Math.PI / 2;
      spare.position.set(0, wr + 0.66, -hl - 0.1);
      bodyGroup.add(spare);
    }

    // Chrome exhaust tip
    addPart(bodyGroup, new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10), CHROME_MAT, spec.width * 0.3, wr - 0.05, -hl - 0.08).rotation.x = Math.PI / 2;

    // UP Police Roof Lightbar + red/blue stripe
    if (isPolice) {
      addPart(bodyGroup, new THREE.BoxGeometry(spec.width * 0.98, 0.12, spec.length * 0.92), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }), 0, 1.02, 0, false);
      beaconRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.2, roughness: 0.12 });
      beaconBlue = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 1.2, roughness: 0.12 });
      addPart(bodyGroup, new THREE.BoxGeometry(0.98, 0.08, 0.26), DARK_TRIM, 0, 1.9, 0.2);
      addPart(bodyGroup, new THREE.CapsuleGeometry(0.08, 0.24, 6, 10), beaconRed, -0.24, 1.98, 0.2, false).rotation.z = Math.PI / 2;
      addPart(bodyGroup, new THREE.CapsuleGeometry(0.08, 0.24, 6, 10), beaconBlue, 0.24, 1.98, 0.2, false).rotation.z = Math.PI / 2;
    }

    // Projector headlights (round iconic on Thar!) & LED taillights
    const lx = spec.width * 0.35;
    if (isThar) {
      for (const side of [-1, 1]) {
        const hlLamp = addPart(bodyGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), headMat, side * lx, grillY + 0.04, hl + 0.04, false);
        hlLamp.rotation.x = Math.PI / 2;
      }
    } else {
      addPart(bodyGroup, new THREE.BoxGeometry(0.32, 0.14, 0.08), headMat, -lx, grillY + 0.02, hl + 0.04, false);
      addPart(bodyGroup, new THREE.BoxGeometry(0.32, 0.14, 0.08), headMat, lx, grillY + 0.02, hl + 0.04, false);
    }
    addPart(bodyGroup, new THREE.BoxGeometry(0.32, 0.14, 0.08), tailMat, -lx, isSuv ? 1.0 : 0.76, -hl - 0.02, false);
    addPart(bodyGroup, new THREE.BoxGeometry(0.32, 0.14, 0.08), tailMat, lx, isSuv ? 1.0 : 0.76, -hl - 0.02, false);

    // UP 96 CK 2026 License Plates
    addPlates(wr + 0.09, hl + 0.14, wr + 0.11, -hl - 0.14, 0.48);
  }

  return {
    group,
    bodyGroup,
    wheels,
    frontWheelPivots,
    headlightMats,
    taillightMats,
    beaconRed,
    beaconBlue,
    type,
  };
}
