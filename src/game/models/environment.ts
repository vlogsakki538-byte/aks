import * as THREE from 'three';
import {
  BRIDGES,
  RIVER_LEVEL,
  ROAD_SEGMENTS,
  TERRAIN_SIZE,
  groundHeightAt,
  isOnRoad,
  riverCenterAndWidthAtZ,
} from '../worldData';
import { ProceduralTexturePack } from '../textures';

export interface EnvironmentBuild {
  waterUniforms: { uTime: { value: number }; uSunDir: { value: THREE.Vector3 } };
  lampBulbMats: THREE.MeshStandardMaterial[];
  skyMat: THREE.ShaderMaterial;
  skyUniforms: {
    uTopColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uTime: { value: number };
    uCloudCover: { value: number };
    uCloudTint: { value: THREE.Color };
  };
  starsPoints: THREE.Points;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildEnvironment(
  scene: THREE.Scene,
  textures: ProceduralTexturePack,
): EnvironmentBuild {
  // 1. Atmospheric Sky Dome with Volumetric-Style Drifting fBM Clouds & Mie Sun Glow
  const skyUniforms = {
    uTopColor: { value: new THREE.Color(0x2864a8) },
    uHorizonColor: { value: new THREE.Color(0xdccbb0) },
    uSunDir: { value: new THREE.Vector3(0.45, 0.55, -0.35).normalize() },
    uTime: { value: 0 },
    uCloudCover: { value: 0.42 },
    uCloudTint: { value: new THREE.Color(0xfffaf0) },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform float uTime;
      uniform float uCloudCover;
      uniform vec3 uCloudTint;
      varying vec3 vDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.54));

        // Mie atmospheric sun halo & crisp solar disc
        float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
        col += vec3(1.0, 0.82, 0.52) * pow(sunAmt, 16.0) * 0.35;
        col += vec3(1.0, 0.92, 0.76) * pow(sunAmt, 110.0) * 0.72;
        col += vec3(1.0, 0.98, 0.9) * smoothstep(0.9982, 0.9994, sunAmt) * 1.9;

        // Soft drifting procedural cumulus + wispy high cirrus clouds overhead
        if (d.y > 0.03) {
          vec2 cuv = d.xz / (d.y + 0.19) * 1.85 + vec2(uTime * 0.0085, uTime * 0.004);
          float c1 = fbm(cuv);
          float c2 = fbm(cuv * 2.2 - vec2(uTime * 0.012, 0.0));
          float density = smoothstep(0.60 - uCloudCover * 0.34, 0.85, c1 * 0.72 + c2 * 0.30);
          float cirrus = smoothstep(0.62, 0.90, fbm(cuv * 3.4 + vec2(0.0, uTime * 0.005))) * 0.28;
          float rim = smoothstep(0.38, 0.76, fbm(cuv + normalize(uSunDir).xz * 0.09));
          vec3 cloudCol = mix(uCloudTint * 0.72, uCloudTint * 1.15, rim + sunAmt * 0.30);
          float fade = smoothstep(0.03, 0.22, d.y);
          col = mix(col, cloudCol, clamp(density + cirrus, 0.0, 1.0) * fade * 0.88);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1480, 28, 20), skyMat));

  // Crisp night starfield
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  const rand = seededRandom(4207);
  for (let i = 0; i < starCount; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(0.14 + rand() * 0.86);
    const r = 1350;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starsPoints = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xfef3c7, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }),
  );
  scene.add(starsPoints);

  // 2. High-Resolution Sculpted Terrain with Micro-Detail Albedo & Bump Maps
  const segs = 160;
  const terrainGeo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const col = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = groundHeightAt(x, z, true);
    pos.setY(i, y);

    const { x: rx, halfWidth } = riverCenterAndWidthAtZ(z);
    const distRiver = Math.abs(x - rx);

    if (y < RIVER_LEVEL + 0.65 && distRiver < halfWidth + 15) {
      col.setHex(0xb4946a); // damp riverside sand
    } else if (y > 16) {
      const rockMix = Math.min(1, (y - 16) / 24);
      col.setHex(0x5a6e38).lerp(new THREE.Color(0x8a6448), rockMix * 0.72);
    } else if (Math.hypot(x - 270, z + 290) < 170) {
      col.setHex(0x8c7d66); // urban warm earth
    } else if (Math.hypot(x - 470, z - 190) < 155 && Math.sin(x * 0.055) * Math.cos(z * 0.055) > 0.14) {
      col.setHex(0xc49f30); // golden Bundelkhand mustard crops
    } else if (Math.hypot(x + 250, z - 480) < 260) {
      col.setHex(0x416030); // lush forest floor
    } else {
      const n = Math.sin(x * 0.022) * Math.cos(z * 0.019) * 0.5 + 0.5;
      col.setHex(0x556f39).lerp(new THREE.Color(0x887952), n * 0.42);
    }
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: textures.terrainDetail,
      bumpMap: textures.terrainBump,
      bumpScale: 0.42,
      roughness: 0.94,
      metalness: 0.02,
    }),
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // 3. Realistic Mandakini River with Animated Ripples, Foam & Sun Specular Reflections
  const riverSteps = 132;
  const riverVerts: number[] = [];
  const riverUvs: number[] = [];
  const riverIdx: number[] = [];
  for (let i = 0; i <= riverSteps; i++) {
    const z = 1040 - (i / riverSteps) * 2080;
    const { x, halfWidth } = riverCenterAndWidthAtZ(z);
    const w = halfWidth + 11;
    riverVerts.push(x - w, RIVER_LEVEL, z, x + w, RIVER_LEVEL, z);
    riverUvs.push(0, i * 0.45, 1, i * 0.45);
    if (i < riverSteps) {
      const b = i * 2;
      riverIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const riverGeo = new THREE.BufferGeometry();
  riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(riverVerts, 3));
  riverGeo.setAttribute('uv', new THREE.Float32BufferAttribute(riverUvs, 2));
  riverGeo.setIndex(riverIdx);
  riverGeo.computeVertexNormals();

  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.55, -0.35).normalize() },
  };
  const riverMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e5e66,
    roughness: 0.1,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.93,
  });
  riverMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.uniforms.uSunDir = waterUniforms.uSunDir;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;\nvarying vec2 vRiverUv;\nvarying vec3 vWorldPos;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vRiverUv = uv;
         transformed.y += sin(position.x * 0.28 + uTime * 2.1) * 0.08 + cos(position.z * 0.2 - uTime * 1.5) * 0.09;
         vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;\nuniform vec3 uSunDir;\nvarying vec2 vRiverUv;\nvarying vec3 vWorldPos;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float r1 = sin(vRiverUv.x * 48.0 + uTime * 1.8 + sin(vRiverUv.y * 14.0));
         float r2 = cos(vRiverUv.y * 38.0 - uTime * 2.5 + cos(vRiverUv.x * 18.0));
         float r3 = sin((vRiverUv.x + vRiverUv.y) * 28.0 + uTime * 1.3);
         float ripple = (r1 * r2 * 0.65 + r3 * 0.35) * 0.5 + 0.5;
         vec3 viewDir = normalize(cameraPosition - vWorldPos);
         vec3 norm = normalize(vec3((r1 + r3 * 0.4) * 0.09, 1.0, (r2 - r3 * 0.4) * 0.09));
         float fresnel = pow(1.0 - max(dot(norm, viewDir), 0.0), 3.4);
         vec3 skyRefl = mix(vec3(0.42, 0.58, 0.72), vec3(0.86, 0.76, 0.62), max(uSunDir.y, 0.0) * 0.35);
         vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
         float spec = pow(max(dot(norm, halfVec), 0.0), 82.0);
         float edge = smoothstep(0.0, 0.16, vRiverUv.x) * smoothstep(1.0, 0.84, vRiverUv.x);
         float foam = (1.0 - edge) * 0.42 + smoothstep(0.74, 0.95, ripple) * 0.15;
         vec3 deepCol = mix(vec3(0.04, 0.24, 0.28), diffuseColor.rgb, edge);
         diffuseColor.rgb = mix(deepCol, skyRefl, fresnel * 0.58);
         diffuseColor.rgb = mix(vec3(0.42, 0.45, 0.36), diffuseColor.rgb, edge);
         diffuseColor.rgb += foam * 0.42 + vec3(1.0, 0.91, 0.74) * spec * 1.85;`,
      );
  };
  scene.add(new THREE.Mesh(riverGeo, riverMat));

  // 4. Realistic Asphalt Roads with Bump/Roughness + Raised Footpaths & Painted Curbs!
  const highwayMat = new THREE.MeshStandardMaterial({
    map: textures.roadAsphalt,
    bumpMap: textures.roadBump,
    bumpScale: 0.16,
    roughnessMap: textures.roadRough,
    roughness: 0.95,
    metalness: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const parikramaMat = new THREE.MeshStandardMaterial({
    map: textures.parikramaStone,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.18,
    roughness: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const villageRoadMat = new THREE.MeshStandardMaterial({
    color: 0x9b805c,
    bumpMap: textures.terrainBump,
    bumpScale: 0.2,
    roughness: 0.96,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const footpathMat = new THREE.MeshStandardMaterial({
    map: textures.footpathTile,
    roughness: 0.86,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    map: textures.curbTexture,
    roughness: 0.75,
  });

  ROAD_SEGMENTS.forEach((seg, segIdx) => {
    const dx = seg.b[0] - seg.a[0];
    const dz = seg.b[1] - seg.a[1];
    const len = Math.hypot(dx, dz);
    const steps = Math.max(4, Math.ceil(len / 9));
    const nx = -dz / len;
    const nz = dx / len;
    const halfW = seg.width * 0.5;

    const verts: number[] = [];
    const uvs: number[] = [];
    const idxs: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = seg.a[0] + dx * t;
      const cz = seg.a[1] + dz * t;
      const cy = groundHeightAt(cx, cz) + 0.15;
      verts.push(cx - nx * halfW, cy, cz - nz * halfW, cx + nx * halfW, cy, cz + nz * halfW);
      uvs.push(0, (i / steps) * (len / 20), 1, (i / steps) * (len / 20));
      if (i < steps) {
        const b = i * 2;
        idxs.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    rGeo.setIndex(idxs);
    rGeo.computeVertexNormals();
    const rMesh = new THREE.Mesh(rGeo, seg.kind === 'parikrama' ? parikramaMat : seg.kind === 'village' ? villageRoadMat : highwayMat);
    rMesh.receiveShadow = true;
    scene.add(rMesh);

    // Add realistic raised tiled footpaths & black/yellow painted curbs on city & highway town roads
    if (segIdx < 12) {
      for (const side of [-1, 1]) {
        const fpW = 2.4;
        const inner = halfW;
        const outer = halfW + fpW;
        const fVerts: number[] = [];
        const fUvs: number[] = [];
        const fIdxs: number[] = [];
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const cx = seg.a[0] + dx * t;
          const cz = seg.a[1] + dz * t;
          const fy = groundHeightAt(cx, cz) + 0.34;
          fVerts.push(
            cx + nx * inner * side, fy, cz + nz * inner * side,
            cx + nx * outer * side, fy, cz + nz * outer * side,
          );
          fUvs.push(0, t * (len / 8), 1, t * (len / 8));
          if (i < steps) {
            const b = i * 2;
            fIdxs.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          }
        }
        const fGeo = new THREE.BufferGeometry();
        fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fVerts, 3));
        fGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fUvs, 2));
        fGeo.setIndex(fIdxs);
        fGeo.computeVertexNormals();
        const fMesh = new THREE.Mesh(fGeo, footpathMat);
        fMesh.receiveShadow = true;
        scene.add(fMesh);
      }
      // Subtle painted curb strips at start/mid/end along town road shoulders
      const curbCount = Math.max(1, Math.floor(len / 28));
      const ang = Math.atan2(dx, dz);
      for (let i = 0; i < curbCount; i++) {
        const t = (i + 0.5) / curbCount;
        const cx = seg.a[0] + dx * t;
        const cz = seg.a[1] + dz * t;
        const cy = groundHeightAt(cx, cz) + 0.24;
        for (const side of [-1, 1]) {
          const cBlock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, Math.min(22, len / curbCount - 2)), curbMat);
          cBlock.position.set(cx + nx * (halfW + 0.14) * side, cy, cz + nz * (halfW + 0.14) * side);
          cBlock.rotation.y = ang;
          cBlock.receiveShadow = true;
          scene.add(cBlock);
        }
      }
    }
  });

  // 5. Bridges spanning Mandakini River
  const bridgeStoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneGhat,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.2,
    roughness: 0.85,
  });
  const railingMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc8, roughness: 0.72 });
  const lampBulbMats: THREE.MeshStandardMaterial[] = [];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff7ed,
    emissive: 0xffb347,
    emissiveIntensity: 0.35,
    roughness: 0.18,
  });
  lampBulbMats.push(bulbMat);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c3238, roughness: 0.45, metalness: 0.72 });

  const addStreetLamp = (x: number, y: number, z: number, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.8, 8), poleMat);
    base.position.y = 0.4;
    g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.13, 6.4, 8), poleMat);
    pole.position.y = 3.5;
    pole.castShadow = true;
    g.add(pole);
    // Curved gooseneck arm
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.09, 0.09), poleMat);
    arm.position.set(0.62, 6.65, 0);
    arm.rotation.z = 0.12;
    g.add(arm);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.3), poleMat);
    housing.position.set(1.24, 6.68, 0);
    g.add(housing);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.24), bulbMat);
    lamp.position.set(1.24, 6.56, 0);
    g.add(lamp);
    scene.add(g);
  };

  BRIDGES.forEach((br) => {
    const dx = br.b[0] - br.a[0];
    const dz = br.b[1] - br.a[1];
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const bg = new THREE.Group();
    bg.position.set((br.a[0] + br.b[0]) * 0.5, 0, (br.a[1] + br.b[1]) * 0.5);
    bg.rotation.y = ang;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(br.width + 1.8, 0.78, len + 2.5), bridgeStoneMat);
    deck.position.y = br.deckY - 0.39;
    deck.castShadow = true;
    deck.receiveShadow = true;
    bg.add(deck);

    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.12, len + 1.8), railingMat);
      wall.position.set(side * (br.width * 0.5 + 0.55), br.deckY + 0.52, 0);
      wall.castShadow = true;
      bg.add(wall);
    }
    const pierCount = Math.max(3, Math.floor(len / 24));
    for (let i = 1; i < pierCount; i++) {
      const pz = -len * 0.5 + (i / pierCount) * len;
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.8, br.deckY - RIVER_LEVEL + 5.0, 12), bridgeStoneMat);
      pier.position.set(0, br.deckY - 2.8, pz);
      bg.add(pier);
    }
    scene.add(bg);

    const nx = -dz / len;
    const nz = dx / len;
    for (let i = 1; i < 4; i++) {
      const t = i / 4;
      addStreetLamp(
        br.a[0] + dx * t + nx * (br.width * 0.5 + 0.55),
        br.deckY,
        br.a[1] + dz * t + nz * (br.width * 0.5 + 0.55),
        ang + Math.PI / 2,
      );
    }
  });

  // 6. Streetlamps & Overhead Indian Utility Poles along Karwi/Sitapur Roads
  ROAD_SEGMENTS.slice(0, 13).forEach((seg) => {
    const dx = seg.b[0] - seg.a[0];
    const dz = seg.b[1] - seg.a[1];
    const len = Math.hypot(dx, dz);
    const nx = -dz / len;
    const nz = dx / len;
    const count = Math.max(1, Math.floor(len / 40));
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1);
      const side = i % 2 === 0 ? 1 : -1;
      const lx = seg.a[0] + dx * t + nx * (seg.width * 0.5 + 2.5) * side;
      const lz = seg.a[1] + dz * t + nz * (seg.width * 0.5 + 2.5) * side;
      const ly = groundHeightAt(lx, lz);
      if (ly > RIVER_LEVEL + 0.6) {
        addStreetLamp(lx, ly, lz, Math.atan2(dx, dz) + (side > 0 ? Math.PI : 0));
      }
    }
  });

  // Traffic signals at major intersections
  const addTrafficSignal = (x: number, z: number) => {
    const y = groundHeightAt(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.4, 8), poleMat);
    post.position.y = 2.7;
    g.add(post);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.4, 0.42), new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.55 }));
    box.position.y = 5.2;
    g.add(box);
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.0 }));
    red.position.set(0, 5.6, 0.22);
    const amb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.6 }));
    amb.position.set(0, 5.2, 0.22);
    const grn = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.1 }));
    grn.position.set(0, 4.8, 0.22);
    g.add(red, amb, grn);
    scene.add(g);
  };
  addTrafficSignal(254, -271);
  addTrafficSignal(124, -36);
  addTrafficSignal(32, -132);
  addTrafficSignal(343, -322);

  // Crisp Indian Zebra Crossings at major Karwi & Sitapur intersections
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf1ece2,
    roughness: 0.78,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const addZebraCrossing = (x: number, z: number, rotY: number) => {
    const zg = new THREE.Group();
    zg.position.set(x, groundHeightAt(x, z) + 0.19, z);
    zg.rotation.y = rotY;
    for (let i = -3; i <= 3; i++) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 3.2), stripeMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(i * 1.15, 0, 0);
      strip.receiveShadow = true;
      zg.add(strip);
    }
    scene.add(zg);
  };
  addZebraCrossing(248, -278, 0.18);
  addZebraCrossing(338, -326, -0.4);
  addZebraCrossing(22, -124, 0.1);
  addZebraCrossing(408, -396, 0);

  // 7. Realistic Alpha-Cutout Leaf-Cluster Indian Trees (Neem, Banyan, Peepal, Mango)
  const treeCount = 680;
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.52, 4.6, 8);
  trunkGeo.translate(0, 2.3, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.barkTex,
    bumpMap: textures.barkBump,
    bumpScale: 0.26,
    roughness: 0.94,
  });

  // Natural 4-card layered volumetric leaf-sprig crown so trees look lush from ground & aerial angles
  const leafPlaneA = new THREE.PlaneGeometry(7.8, 6.8);
  leafPlaneA.translate(0, 6.0, 0);
  const leafPlaneB = new THREE.PlaneGeometry(7.4, 6.4);
  leafPlaneB.rotateY(Math.PI / 3);
  leafPlaneB.translate(0.7, 6.6, 0.35);
  const leafPlaneC = new THREE.PlaneGeometry(7.4, 6.4);
  leafPlaneC.rotateY(-Math.PI / 3);
  leafPlaneC.translate(-0.6, 5.7, -0.45);
  const leafPlaneTop = new THREE.PlaneGeometry(7.2, 7.2);
  leafPlaneTop.rotateX(-Math.PI / 2);
  leafPlaneTop.translate(0, 7.5, 0);

  const leafMat = new THREE.MeshStandardMaterial({
    map: textures.leafCluster,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.02,
  });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const leavesA = new THREE.InstancedMesh(leafPlaneA, leafMat, treeCount);
  const leavesB = new THREE.InstancedMesh(leafPlaneB, leafMat, treeCount);
  const leavesC = new THREE.InstancedMesh(leafPlaneC, leafMat, treeCount);
  const leavesTop = new THREE.InstancedMesh(leafPlaneTop, leafMat, treeCount);
  trunks.castShadow = true;
  leavesA.castShadow = true;
  leavesA.receiveShadow = true;
  leavesB.receiveShadow = true;
  leavesC.receiveShadow = true;
  leavesTop.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const leafPalette = [0xffffff, 0xe8f5d2, 0xd8e8b8, 0xcbe0b0, 0xf2eed0];
  let placed = 0;
  let attempts = 0;

  while (placed < treeCount && attempts < treeCount * 9) {
    attempts++;
    let x = 0;
    let z = 0;
    if (placed < 165) {
      const ang = rand() * Math.PI * 2;
      const r = 14 + rand() * 82;
      x = -315 + Math.cos(ang) * r;
      z = 80 + Math.sin(ang) * r;
    } else if (placed < 280) {
      if (placed < 225) {
        const ang = rand() * Math.PI * 2;
        const r = 24 + rand() * 90;
        x = 235 + Math.cos(ang) * r;
        z = 300 + Math.sin(ang) * r;
      } else {
        const ang = rand() * Math.PI * 2;
        const r = 22 + rand() * 78;
        x = -365 + Math.cos(ang) * r;
        z = 485 + Math.sin(ang) * r;
      }
    } else {
      x = (rand() - 0.5) * 1500;
      z = (rand() - 0.5) * 1500;
    }

    const { x: rx, halfWidth } = riverCenterAndWidthAtZ(z);
    if (Math.abs(x - rx) < halfWidth + 12) continue;
    if (isOnRoad(x, z, 10)) continue;
    if (Math.hypot(x - 420, z + 400) < 60) continue;
    if (Math.hypot(x - 245, z + 280) < 54) continue;
    if (Math.hypot(x - 335, z + 330) < 42) continue;
    if (Math.hypot(x - 410, z + 45) < 46) continue;
    if (Math.hypot(x + 125, z + 5) < 40) continue;
    if (Math.hypot(x - 135, z + 135) < 28) continue;
    if (Math.hypot(x - 155, z + 295) < 30) continue;
    if (Math.hypot(x - 90, z + 210) < 34) continue;
    if (Math.hypot(x - 295, z + 185) < 36) continue;
    if (Math.hypot(x + 232, z - 145) < 24) continue;
    if (Math.hypot(x - 225, z - 205) < 22) continue;

    const y = groundHeightAt(x, z, true);
    if (y < RIVER_LEVEL + 1.0) continue;

    const s = 0.8 + rand() * 0.96;
    dummy.position.set(x, y - 0.2, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(s, s * (0.88 + rand() * 0.32), s);
    dummy.updateMatrix();
    trunks.setMatrixAt(placed, dummy.matrix);
    leavesA.setMatrixAt(placed, dummy.matrix);
    leavesB.setMatrixAt(placed, dummy.matrix);
    leavesC.setMatrixAt(placed, dummy.matrix);
    leavesTop.setMatrixAt(placed, dummy.matrix);

    tint.setHex(leafPalette[Math.floor(rand() * leafPalette.length)]);
    leavesA.setColorAt(placed, tint);
    leavesB.setColorAt(placed, tint);
    leavesC.setColorAt(placed, tint);
    leavesTop.setColorAt(placed, tint);
    placed++;
  }

  [trunks, leavesA, leavesB, leavesC, leavesTop].forEach((m) => {
    m.count = placed;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    scene.add(m);
  });

  // 8. Instanced Wild Grass Tufts & Roadside Scrub
  const grassCount = 900;
  const grassGeo = new THREE.PlaneGeometry(1.9, 1.45);
  grassGeo.translate(0, 0.65, 0);
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.grassBlade,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });
  const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  let gPlaced = 0;
  for (let i = 0; i < 2400 && gPlaced < grassCount; i++) {
    const x = (rand() - 0.5) * 980;
    const z = (rand() - 0.5) * 980;
    if (isOnRoad(x, z, 5)) continue;
    const { x: rx, halfWidth } = riverCenterAndWidthAtZ(z);
    if (Math.abs(x - rx) < halfWidth + 2) continue;
    const y = groundHeightAt(x, z, true);
    if (y < RIVER_LEVEL + 0.35) continue;
    dummy.position.set(x, y - 0.1, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    const gs = 0.75 + rand() * 0.85;
    dummy.scale.set(gs, gs, gs);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(gPlaced, dummy.matrix);
    gPlaced++;
  }
  grassMesh.count = gPlaced;
  grassMesh.instanceMatrix.needsUpdate = true;
  grassMesh.computeBoundingSphere();
  scene.add(grassMesh);

  // 9. Instanced Vindhyachal Sandstone Boulders
  const rockCount = 160;
  const rockGeo = new THREE.DodecahedronGeometry(2.3, 1);
  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.terrainDetail,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.35,
    roughness: 0.93,
  });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  let rPlaced = 0;
  for (let i = 0; i < 700 && rPlaced < rockCount; i++) {
    const x = (rand() - 0.5) * 1450;
    const z = (rand() - 0.5) * 1450;
    const y = groundHeightAt(x, z, true);
    if (isOnRoad(x, z, 8)) continue;
    if (y < 6 && Math.abs(x - riverCenterAndWidthAtZ(z).x) > 42) continue;
    const s = 0.6 + rand() * 1.4;
    dummy.position.set(x, y - 0.4, z);
    dummy.rotation.set(rand() * 1.5, rand() * 6.28, rand() * 0.5);
    dummy.scale.set(s * (0.9 + rand() * 0.6), s * 0.62, s * (0.9 + rand() * 0.5));
    dummy.updateMatrix();
    rocks.setMatrixAt(rPlaced, dummy.matrix);
    tint.setHex(rand() > 0.5 ? 0x9b7e62 : 0x7c6a58);
    rocks.setColorAt(rPlaced, tint);
    rPlaced++;
  }
  rocks.count = rPlaced;
  rocks.instanceMatrix.needsUpdate = true;
  if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
  rocks.computeBoundingSphere();
  scene.add(rocks);

  return {
    waterUniforms,
    lampBulbMats,
    skyMat,
    skyUniforms,
    starsPoints,
  };
}
