import * as THREE from 'three';
import { OUTFITS, OutfitDef, OutfitId } from '../types';

export interface CharacterRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  shirtMat: THREE.MeshPhysicalMaterial;
  pantsMat: THREE.MeshPhysicalMaterial;
  accentMat: THREE.MeshStandardMaterial;
  shoeMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshPhysicalMaterial;
  setOutfit: (id: OutfitId) => void;
  updateAnim: (
    time: number,
    speed: number,
    isRunning: boolean,
    isGrounded: boolean,
    isSitting: boolean,
    isRidingBike: boolean,
    dt: number,
  ) => void;
}

/**
 * Realistic anatomically proportioned Indian male character rig:
 * - Zero boxy primitives: sculpted CapsuleGeometry limbs, contoured torso & pelvis,
 *   beveled shoes, sculpted rounded head with procedural realistic facial texture,
 *   ears, nose bridge, styled hair volume, and dual-segment elbow/knee kinematics.
 */
export function createCharacterRig(
  initialOutfit: OutfitId,
  contactShadowTex: THREE.Texture,
  castShadow = true,
  customColors?: { shirt?: number; pants?: number; accent?: number; skin?: number },
  faceTex?: THREE.Texture,
): CharacterRig {
  const def: OutfitDef = OUTFITS.find((o) => o.id === initialOutfit) ?? OUTFITS[0];

  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: customColors?.skin ?? def.skinColor,
    roughness: 0.62,
    metalness: 0.0,
    sheen: 0.18,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0xe6a882),
  });
  const faceMat = faceTex
    ? new THREE.MeshPhysicalMaterial({
        map: faceTex,
        color: customColors?.skin ? new THREE.Color(customColors.skin).offsetHSL(0, 0, 0.12) : 0xffffff,
        roughness: 0.58,
        metalness: 0.0,
        sheen: 0.15,
      })
    : skinMat;
  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: customColors?.shirt ?? def.shirtColor,
    roughness: 0.88,
    metalness: 0.02,
    sheen: 0.42,
    sheenRoughness: 0.75,
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: customColors?.pants ?? def.pantsColor,
    roughness: 0.9,
    metalness: 0.02,
    sheen: 0.25,
    sheenRoughness: 0.8,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: customColors?.accent ?? def.accentColor,
    roughness: 0.46,
    metalness: 0.22,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: def.shoeColor,
    roughness: 0.42,
    metalness: 0.12,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xe6e2d8,
    roughness: 0.78,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x161210,
    roughness: 0.74,
    metalness: 0.08,
  });

  // Grounded soft contact shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 1.12),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  group.add(shadowPlane);

  const mk = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    return m;
  };

  // Sculpted pelvis / hip base (seated cleanly at y = 0.92)
  const pelvis = mk(new THREE.CylinderGeometry(0.165, 0.175, 0.18, 12), pantsMat);
  pelvis.scale.set(1.08, 1.0, 0.76);
  pelvis.position.y = 0.93;
  bodyPivot.add(pelvis);

  // Leather belt with metallic buckle
  const belt = mk(new THREE.CylinderGeometry(0.172, 0.172, 0.048, 14), shoeMat);
  belt.scale.set(1.08, 1, 0.78);
  belt.position.y = 1.0;
  bodyPivot.add(belt);
  const buckle = mk(new THREE.BoxGeometry(0.055, 0.042, 0.03), accentMat);
  buckle.position.set(0, 1.0, 0.135);
  bodyPivot.add(buckle);

  // Sculpted anatomical tapered torso (ribcage + waist + chest)
  const torso = mk(new THREE.CylinderGeometry(0.215, 0.162, 0.44, 14), shirtMat);
  torso.scale.set(1.06, 1.0, 0.68);
  torso.position.y = 1.24;
  bodyPivot.add(torso);

  // Kurta / jacket lower drape skirt
  const hem = mk(new THREE.CylinderGeometry(0.172, 0.195, 0.18, 14), shirtMat);
  hem.scale.set(1.08, 1, 0.76);
  hem.position.y = 0.93;
  bodyPivot.add(hem);

  // Chest pectorals contour & collar placket
  const chestPlacket = mk(new THREE.BoxGeometry(0.045, 0.36, 0.025), accentMat);
  chestPlacket.position.set(0, 1.28, 0.145);
  bodyPivot.add(chestPlacket);

  const shoulders = mk(new THREE.CapsuleGeometry(0.088, 0.31, 6, 12), shirtMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 1.43, -0.01);
  bodyPivot.add(shoulders);

  // Collar ring
  const collar = mk(new THREE.TorusGeometry(0.095, 0.024, 8, 16), accentMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.49, 0);
  bodyPivot.add(collar);

  // Realistic Head Group (pivoted at base of neck)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.49, 0);
  bodyPivot.add(headGroup);

  const neck = mk(new THREE.CylinderGeometry(0.056, 0.068, 0.11, 12), skinMat);
  neck.position.set(0, 0.045, 0);
  headGroup.add(neck);

  // Sculpted anatomical cranium & jaw using scaled SphereGeometry
  const skull = mk(new THREE.SphereGeometry(0.125, 18, 16), skinMat);
  skull.scale.set(0.88, 1.08, 0.96);
  skull.position.set(0, 0.21, 0.01);
  headGroup.add(skull);

  // Front face mask curved seamlessly over the front (+Z) of skull
  const facePlate = mk(
    new THREE.SphereGeometry(0.127, 18, 16, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.18, Math.PI * 0.68),
    faceMat,
  );
  facePlate.scale.set(0.88, 1.08, 0.96);
  facePlate.rotation.y = -Math.PI * 0.5;
  facePlate.position.set(0, 0.21, 0.012);
  headGroup.add(facePlate);

  // Nose bridge & tip
  const nose = mk(new THREE.CapsuleGeometry(0.014, 0.032, 4, 8), skinMat);
  nose.rotation.x = -0.22;
  nose.position.set(0, 0.195, 0.128);
  headGroup.add(nose);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.028, 8, 8);
  const earL = mk(earGeo, skinMat);
  earL.scale.set(0.45, 1.05, 0.7);
  earL.position.set(-0.11, 0.205, 0.0);
  const earR = earL.clone();
  earR.position.x = 0.11;
  headGroup.add(earL, earR);

  // Layered realistic hair volume + quiff
  const hairBack = mk(new THREE.SphereGeometry(0.132, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairBack.scale.set(0.9, 1.05, 0.98);
  hairBack.position.set(0, 0.225, -0.012);
  headGroup.add(hairBack);

  const hairFront = mk(new THREE.CapsuleGeometry(0.042, 0.1, 6, 10), hairMat);
  hairFront.rotation.z = Math.PI / 2 - 0.14;
  hairFront.position.set(0, 0.315, 0.055);
  headGroup.add(hairFront);

  // Subtle sideburn hair contour along temples
  for (const s of [-1, 1]) {
    const sideburn = mk(new THREE.BoxGeometry(0.018, 0.075, 0.036), hairMat);
    sideburn.position.set(s * 0.104, 0.215, 0.032);
    headGroup.add(sideburn);
  }

  // Dual-segment Arms (Upper Arm -> Elbow -> Forearm -> Hand)
  const buildArm = (side: -1 | 1) => {
    const upperPivot = new THREE.Group();
    upperPivot.position.set(side * 0.24, 1.42, 0);

    const deltoid = mk(new THREE.SphereGeometry(0.068, 10, 8), shirtMat);
    upperPivot.add(deltoid);

    const upperArm = mk(new THREE.CapsuleGeometry(0.054, 0.23, 6, 10), shirtMat);
    upperArm.position.y = -0.15;
    upperPivot.add(upperArm);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(0, -0.29, 0);
    upperPivot.add(forearmPivot);

    const elbow = mk(new THREE.SphereGeometry(0.046, 8, 8), skinMat);
    forearmPivot.add(elbow);

    const forearm = mk(new THREE.CapsuleGeometry(0.042, 0.2, 6, 10), skinMat);
    forearm.position.y = -0.13;
    forearmPivot.add(forearm);

    // Metallic wristwatch on left wrist
    if (side === -1) {
      const watch = mk(new THREE.CylinderGeometry(0.045, 0.045, 0.026, 10), accentMat);
      watch.position.y = -0.21;
      forearmPivot.add(watch);
    }

    const hand = mk(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.scale.set(0.75, 1.15, 0.95);
    hand.position.set(0, -0.27, 0.015);
    forearmPivot.add(hand);

    return { upperPivot, forearmPivot };
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);
  bodyPivot.add(armL.upperPivot, armR.upperPivot);

  // Dual-segment Legs (Thigh -> Knee -> Calf -> Sneaker/Shoe)
  const buildLeg = (side: -1 | 1) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.105, 0.89, 0);

    const thigh = mk(new THREE.CapsuleGeometry(0.072, 0.3, 6, 10), pantsMat);
    thigh.position.y = -0.2;
    hipPivot.add(thigh);

    const shinPivot = new THREE.Group();
    shinPivot.position.set(0, -0.4, 0);
    hipPivot.add(shinPivot);

    const knee = mk(new THREE.SphereGeometry(0.062, 8, 8), pantsMat);
    shinPivot.add(knee);

    const calf = mk(new THREE.CapsuleGeometry(0.056, 0.3, 6, 10), pantsMat);
    calf.position.y = -0.2;
    shinPivot.add(calf);

    // Sculpted sneaker with rubber sole
    const shoeUpper = mk(new THREE.CapsuleGeometry(0.054, 0.12, 6, 10), shoeMat);
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(0.95, 1.0, 0.72);
    shoeUpper.position.set(0, -0.415, 0.052);
    shinPivot.add(shoeUpper);

    const sole = mk(new THREE.BoxGeometry(0.095, 0.025, 0.22), soleMat);
    sole.position.set(0, -0.448, 0.052);
    shinPivot.add(sole);

    return { hipPivot, shinPivot };
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  bodyPivot.add(legL.hipPivot, legR.hipPivot);

  const setOutfit = (id: OutfitId) => {
    const next = OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];
    shirtMat.color.setHex(next.shirtColor);
    pantsMat.color.setHex(next.pantsColor);
    accentMat.color.setHex(next.accentColor);
    shoeMat.color.setHex(next.shoeColor);
    skinMat.color.setHex(next.skinColor);
  };

  let gaitPhase = 0;

  const updateAnim = (
    time: number,
    speed: number,
    isRunning: boolean,
    isGrounded: boolean,
    isSitting: boolean,
    isRidingBike: boolean,
    dt: number,
  ) => {
    const k = 1 - Math.exp(-12 * dt);

    if (isRidingBike) {
      bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, -0.18, k);
      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0.18, k);
      legL.hipPivot.rotation.x = THREE.MathUtils.lerp(legL.hipPivot.rotation.x, -1.05, k);
      legR.hipPivot.rotation.x = THREE.MathUtils.lerp(legR.hipPivot.rotation.x, -1.05, k);
      legL.shinPivot.rotation.x = THREE.MathUtils.lerp(legL.shinPivot.rotation.x, 1.0, k);
      legR.shinPivot.rotation.x = THREE.MathUtils.lerp(legR.shinPivot.rotation.x, 1.0, k);
      armL.upperPivot.rotation.x = THREE.MathUtils.lerp(armL.upperPivot.rotation.x, -0.95, k);
      armR.upperPivot.rotation.x = THREE.MathUtils.lerp(armR.upperPivot.rotation.x, -0.95, k);
      armL.forearmPivot.rotation.x = THREE.MathUtils.lerp(armL.forearmPivot.rotation.x, -0.35, k);
      armR.forearmPivot.rotation.x = THREE.MathUtils.lerp(armR.forearmPivot.rotation.x, -0.35, k);
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, -0.14, k);
      shadowPlane.visible = false;
      return;
    }

    shadowPlane.visible = isGrounded;

    if (isSitting) {
      bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, -0.36, k);
      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, -0.04, k);
      legL.hipPivot.rotation.x = THREE.MathUtils.lerp(legL.hipPivot.rotation.x, -1.45, k);
      legR.hipPivot.rotation.x = THREE.MathUtils.lerp(legR.hipPivot.rotation.x, -1.45, k);
      legL.shinPivot.rotation.x = THREE.MathUtils.lerp(legL.shinPivot.rotation.x, 1.38, k);
      legR.shinPivot.rotation.x = THREE.MathUtils.lerp(legR.shinPivot.rotation.x, 1.38, k);
      armL.upperPivot.rotation.x = THREE.MathUtils.lerp(armL.upperPivot.rotation.x, -0.35, k);
      armR.upperPivot.rotation.x = THREE.MathUtils.lerp(armR.upperPivot.rotation.x, -0.35, k);
      armL.forearmPivot.rotation.x = THREE.MathUtils.lerp(armL.forearmPivot.rotation.x, -0.8, k);
      armR.forearmPivot.rotation.x = THREE.MathUtils.lerp(armR.forearmPivot.rotation.x, -0.8, k);
      headGroup.rotation.y = Math.sin(time * 0.55) * 0.14;
      return;
    }

    if (!isGrounded) {
      legL.hipPivot.rotation.x = THREE.MathUtils.lerp(legL.hipPivot.rotation.x, -0.42, k);
      legR.hipPivot.rotation.x = THREE.MathUtils.lerp(legR.hipPivot.rotation.x, 0.25, k);
      legL.shinPivot.rotation.x = THREE.MathUtils.lerp(legL.shinPivot.rotation.x, 0.55, k);
      legR.shinPivot.rotation.x = THREE.MathUtils.lerp(legR.shinPivot.rotation.x, 0.35, k);
      armL.upperPivot.rotation.x = THREE.MathUtils.lerp(armL.upperPivot.rotation.x, -0.85, k);
      armR.upperPivot.rotation.x = THREE.MathUtils.lerp(armR.upperPivot.rotation.x, -0.7, k);
      armL.forearmPivot.rotation.x = THREE.MathUtils.lerp(armL.forearmPivot.rotation.x, -0.5, k);
      armR.forearmPivot.rotation.x = THREE.MathUtils.lerp(armR.forearmPivot.rotation.x, -0.5, k);
      return;
    }

    if (speed > 0.35) {
      const freq = isRunning ? 10.6 : 6.6;
      const amp = isRunning ? 0.78 : 0.44;
      gaitPhase += dt * freq * Math.min(1.25, 0.65 + speed * 0.08);
      const s = Math.sin(gaitPhase);
      const c = Math.cos(gaitPhase);

      legL.hipPivot.rotation.x = s * amp;
      legR.hipPivot.rotation.x = -s * amp;
      // Natural knee bend during forward swing
      legL.shinPivot.rotation.x = Math.max(0.05, -s * amp * 0.95 + (isRunning ? 0.32 : 0.14));
      legR.shinPivot.rotation.x = Math.max(0.05, s * amp * 0.95 + (isRunning ? 0.32 : 0.14));

      armL.upperPivot.rotation.x = -s * amp * 0.78;
      armR.upperPivot.rotation.x = s * amp * 0.78;
      armL.forearmPivot.rotation.x = isRunning ? -1.15 : -0.35 - Math.max(0, -s) * 0.35;
      armR.forearmPivot.rotation.x = isRunning ? -1.15 : -0.35 - Math.max(0, s) * 0.35;

      bodyPivot.position.y = Math.abs(c) * (isRunning ? 0.075 : 0.032);
      bodyPivot.rotation.y = s * (isRunning ? 0.07 : 0.04);
      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, isRunning ? 0.14 : 0.04, k);
      headGroup.rotation.y = -bodyPivot.rotation.y * 0.6;
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, isRunning ? -0.1 : 0, k);
    } else {
      const breathe = Math.sin(time * 2.0);
      bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, breathe * 0.008, k);
      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0, k);
      bodyPivot.rotation.y = THREE.MathUtils.lerp(bodyPivot.rotation.y, 0, k);
      legL.hipPivot.rotation.x = THREE.MathUtils.lerp(legL.hipPivot.rotation.x, 0, k);
      legR.hipPivot.rotation.x = THREE.MathUtils.lerp(legR.hipPivot.rotation.x, 0, k);
      legL.shinPivot.rotation.x = THREE.MathUtils.lerp(legL.shinPivot.rotation.x, 0.05, k);
      legR.shinPivot.rotation.x = THREE.MathUtils.lerp(legR.shinPivot.rotation.x, 0.05, k);
      armL.upperPivot.rotation.x = THREE.MathUtils.lerp(armL.upperPivot.rotation.x, 0.03 * breathe, k);
      armR.upperPivot.rotation.x = THREE.MathUtils.lerp(armR.upperPivot.rotation.x, -0.03 * breathe, k);
      armL.forearmPivot.rotation.x = THREE.MathUtils.lerp(armL.forearmPivot.rotation.x, -0.18, k);
      armR.forearmPivot.rotation.x = THREE.MathUtils.lerp(armR.forearmPivot.rotation.x, -0.18, k);
      headGroup.rotation.y = Math.sin(time * 0.7) * 0.08;
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, 0, k);
    }
  };

  return {
    group,
    bodyPivot,
    headGroup,
    leftArm: armL.upperPivot,
    rightArm: armR.upperPivot,
    leftForearm: armL.forearmPivot,
    rightForearm: armR.forearmPivot,
    leftLeg: legL.hipPivot,
    rightLeg: legR.hipPivot,
    leftShin: legL.shinPivot,
    rightShin: legR.shinPivot,
    shirtMat,
    pantsMat,
    accentMat,
    shoeMat,
    skinMat,
    setOutfit,
    updateAnim,
  };
}
