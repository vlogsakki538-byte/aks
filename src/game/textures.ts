import * as THREE from 'three';

export interface ProceduralTexturePack {
  roadAsphalt: THREE.CanvasTexture;
  roadBump: THREE.CanvasTexture;
  roadRough: THREE.CanvasTexture;
  curbTexture: THREE.CanvasTexture;
  footpathTile: THREE.CanvasTexture;
  terrainDetail: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  parikramaStone: THREE.CanvasTexture;
  sandstoneGhat: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  templeCarved: THREE.CanvasTexture;
  marathaPink: THREE.CanvasTexture;
  buildingOchre: THREE.CanvasTexture;
  buildingCream: THREE.CanvasTexture;
  buildingPeach: THREE.CanvasTexture;
  buildingMint: THREE.CanvasTexture;
  buildingTerracotta: THREE.CanvasTexture;
  buildingEmissive: THREE.CanvasTexture;
  buildingBump: THREE.CanvasTexture;
  buildingRough: THREE.CanvasTexture;
  civicStationTex: THREE.CanvasTexture;
  civicPoliceTex: THREE.CanvasTexture;
  civicHospitalTex: THREE.CanvasTexture;
  civicCollegeTex: THREE.CanvasTexture;
  carvedArchStone: THREE.CanvasTexture;
  wetGhatStone: THREE.CanvasTexture;
  corrugatedTin: THREE.CanvasTexture;
  stripedAwningRed: THREE.CanvasTexture;
  stripedAwningTeal: THREE.CanvasTexture;
  marigoldGarland: THREE.CanvasTexture;
  stationSign: THREE.CanvasTexture;
  busSign: THREE.CanvasTexture;
  policeSign: THREE.CanvasTexture;
  hospitalSign: THREE.CanvasTexture;
  collegeSign: THREE.CanvasTexture;
  petrolSign: THREE.CanvasTexture;
  truckArt: THREE.CanvasTexture;
  licensePlate: THREE.CanvasTexture;
  shopSigns: THREE.CanvasTexture[];
  leafCluster: THREE.CanvasTexture;
  barkTex: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  grassBlade: THREE.CanvasTexture;
  faceTex: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function cfg(
  canvas: HTMLCanvasElement,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function speckle(ctx: CanvasRenderingContext2D, w: number, h: number, n: number, alpha: number, light: boolean, size = 2.2) {
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const s = 0.7 + Math.random() * size;
    ctx.fillStyle = light
      ? `rgba(255,250,235,${Math.random() * alpha})`
      : `rgba(12,10,8,${Math.random() * alpha})`;
    ctx.fillRect(x, y, s, s);
  }
}

function createAsphaltPack(maxAniso: number) {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  const [bc, bctx] = makeCanvas(S, S);
  const [rc, rctx] = makeCanvas(S, S);

  // Rich dark weathered Indian highway tarmac
  ctx.fillStyle = '#2d2c2b';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, S, S);
  rctx.fillStyle = '#cfcfcf';
  rctx.fillRect(0, 0, S, S);

  // Aggregate mineral grain
  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const v = Math.floor(32 + Math.random() * 52);
    ctx.fillStyle = `rgb(${v},${v - 1},${v - 2})`;
    ctx.fillRect(x, y, 2, 2);
    const bv = Math.floor(95 + Math.random() * 85);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, 2, 2);
  }

  // Subtle tar repair patches & cracks
  ctx.fillStyle = 'rgba(20, 19, 18, 0.35)';
  ctx.fillRect(68, 120, 92, 130);
  rctx.fillStyle = 'rgba(95, 95, 95, 0.5)';
  rctx.fillRect(68, 120, 92, 130);

  // Fine asphalt hairline cracks
  ctx.strokeStyle = 'rgba(15, 14, 13, 0.6)';
  ctx.lineWidth = 1.6;
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 2;
  for (let k = 0; k < 5; k++) {
    let cx = 60 + Math.random() * (S - 120);
    let cy = Math.random() * S;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(cx, cy);
    bctx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (Math.random() - 0.5) * 34;
      cy += Math.random() * 28;
      ctx.lineTo(cx, cy);
      bctx.lineTo(cx, cy);
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Polished darker rubber tire tracks (glossy lower roughness)
  ctx.fillStyle = 'rgba(15, 14, 14, 0.25)';
  ctx.fillRect(108, 0, 74, S);
  ctx.fillRect(330, 0, 74, S);
  rctx.fillStyle = '#888888';
  rctx.fillRect(108, 0, 74, S);
  rctx.fillRect(330, 0, 74, S);

  // Dusty Vindhya soil edges
  const lg = ctx.createLinearGradient(0, 0, 58, 0);
  lg.addColorStop(0, 'rgba(148, 122, 92, 0.78)');
  lg.addColorStop(1, 'rgba(148, 122, 92, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, 58, S);

  const rg = ctx.createLinearGradient(S - 58, 0, S, 0);
  rg.addColorStop(0, 'rgba(148, 122, 92, 0)');
  rg.addColorStop(1, 'rgba(148, 122, 92, 0.78)');
  ctx.fillStyle = rg;
  ctx.fillRect(S - 58, 0, 58, S);

  // Crisp weathered yellow shoulder lines + white dashed centerline
  ctx.fillStyle = 'rgba(228, 186, 68, 0.9)';
  ctx.fillRect(34, 0, 9, S);
  ctx.fillRect(S - 43, 0, 9, S);
  // Subtle paint wear
  speckle(ctx, 18, S, 400, 0.28, false, 3);

  ctx.fillStyle = 'rgba(238, 234, 224, 0.92)';
  for (let y = 26; y < S; y += 128) {
    ctx.fillRect(S * 0.5 - 6, y, 12, 74);
  }

  return {
    roadAsphalt: cfg(c, maxAniso, 1, 1, true),
    roadBump: cfg(bc, maxAniso, 1, 1, false),
    roadRough: cfg(rc, maxAniso, 1, 1, false),
  };
}

function createCurbAndFootpath(maxAniso: number) {
  // Classic Indian black-and-yellow municipal curb stripes
  const [cc, cctx] = makeCanvas(256, 64);
  for (let x = 0; x < 256; x += 64) {
    cctx.fillStyle = (x / 64) % 2 === 0 ? '#e6b835' : '#1e1d1b';
    cctx.fillRect(x, 0, 64, 64);
  }
  speckle(cctx, 256, 64, 900, 0.24, false, 2);
  speckle(cctx, 256, 64, 500, 0.14, true, 1.5);

  // Interlocking concrete sidewalk pavers
  const [fc, fctx] = makeCanvas(256, 256);
  fctx.fillStyle = '#8b8378';
  fctx.fillRect(0, 0, 256, 256);
  const bw = 32;
  const bh = 16;
  for (let row = 0; row < 16; row++) {
    const off = (row % 2) * (bw / 2);
    for (let col = -1; col < 9; col++) {
      const tint = (row + col) % 3 === 0 ? '#a87d6d' : '#9c9489';
      fctx.fillStyle = tint;
      fctx.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }
  speckle(fctx, 256, 256, 2600, 0.18, false, 1.8);

  return {
    curbTexture: cfg(cc, maxAniso, 4, 1, true),
    footpathTile: cfg(fc, maxAniso, 1, 2, true),
  };
}

function createTerrainDetailPack(maxAniso: number) {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  const [bc, bctx] = makeCanvas(S, S);

  ctx.fillStyle = '#c8c4bc';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, S, S);

  // Organic layered patches of soil, grass blades, pebbles
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const r = 2 + Math.random() * 10;
    const v = 165 + Math.floor((Math.random() - 0.5) * 65);
    ctx.fillStyle = `rgba(${v},${v},${v - 8},0.16)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = 100 + Math.floor(Math.random() * 70);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
    bctx.fillRect(x, y, 3, 3);
  }
  speckle(ctx, S, S, 10000, 0.2, false, 2);
  speckle(ctx, S, S, 8000, 0.18, true, 1.5);

  return {
    terrainDetail: cfg(c, maxAniso, 42, 42, true),
    terrainBump: cfg(bc, maxAniso, 42, 42, false),
  };
}

function createStonePack(maxAniso: number, base: string, line: string, rows = 8, cols = 4) {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  const [bc, bctx] = makeCanvas(S, S);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, S, S);

  const rh = S / rows;
  const cw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = (Math.random() - 0.5) * 28;
      ctx.fillStyle = shade > 0 ? `rgba(255,244,218,${Math.abs(shade) / 140})` : `rgba(38,24,12,${Math.abs(shade) / 115})`;
      ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      ctx.strokeStyle = line;
      ctx.lineWidth = 3;
      ctx.strokeRect(col * cw + off, r * rh, cw, rh);

      bctx.fillStyle = `rgb(${Math.floor(145 + shade)},${Math.floor(145 + shade)},${Math.floor(145 + shade)})`;
      bctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 4;
      bctx.strokeRect(col * cw + off, r * rh, cw, rh);
    }
  }
  speckle(ctx, S, S, 6500, 0.16, false, 2.2);
  speckle(ctx, S, S, 4500, 0.12, true, 1.8);
  return {
    color: cfg(c, maxAniso, 2, 2, true),
    bump: cfg(bc, maxAniso, 2, 2, false),
  };
}

function createBuildingFacade(
  maxAniso: number,
  wallHex: string,
  trimHex: string,
  floors = 3,
  openShop = true,
): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, S, S);
  // Subtle limewash mottling
  for (let i = 0; i < 65; i++) {
    const px = Math.random() * S;
    const py = Math.random() * S;
    const pr = 22 + Math.random() * 64;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,248,232,0.06)' : 'rgba(26,18,12,0.07)';
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  speckle(ctx, S, S, 7800, 0.13, false, 2.2);
  speckle(ctx, S, S, 4200, 0.11, true, 1.8);

  // Monsoon damp streaks under roof & base grime
  for (let i = 0; i < 32; i++) {
    const sx = Math.random() * S;
    const sw = 8 + Math.random() * 24;
    const g = ctx.createLinearGradient(0, 0, 0, 110 + Math.random() * 170);
    g.addColorStop(0, 'rgba(30,24,18,0.26)');
    g.addColorStop(1, 'rgba(30,24,18,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx, 0, sw, 280);
  }
  const baseGrime = ctx.createLinearGradient(0, 385, 0, S);
  baseGrime.addColorStop(0, 'rgba(28,20,14,0)');
  baseGrime.addColorStop(1, 'rgba(26,20,14,0.42)');
  ctx.fillStyle = baseGrime;
  ctx.fillRect(0, 385, S, 127);

  // Vertical corner pilasters for architectural depth
  for (const px of [0, S - 22]) {
    ctx.fillStyle = trimHex;
    ctx.fillRect(px, 0, 22, S);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(px === 0 ? 22 : px - 5, 0, 5, S);
  }

  const fh = S / floors;
  for (let f = 0; f < floors; f++) {
    const y0 = f * fh;
    // Molded cornice ledge + drop shadow
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, y0, S, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(0, y0, S, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, y0 + 16, S, 10);

    if (f === floors - 1) {
      // Ground-floor stone tile wainscot band
      ctx.fillStyle = '#5f554c';
      ctx.fillRect(0, y0 + 26, S, fh - 26);
      // Shop bays: half-open glowing Indian store or ribbed steel rolling shutter
      for (let i = 0; i < 2; i++) {
        const sx = 34 + i * 240;
        const sy = y0 + 36;
        const sw = 204;
        const sh = fh - 40;
        ctx.fillStyle = '#1d1915';
        ctx.fillRect(sx - 6, sy - 6, sw + 12, sh + 8);
        if (openShop && i === 0) {
          // Warm lit shop interior with shelf silhouettes
          const ig = ctx.createLinearGradient(sx, sy, sx, sy + sh);
          ig.addColorStop(0, '#5a3f24');
          ig.addColorStop(0.55, '#8c6236');
          ig.addColorStop(1, '#2c1e12');
          ctx.fillStyle = ig;
          ctx.fillRect(sx, sy, sw, sh);
          // Colorful goods shelves inside
          const goods = ['#dc2626', '#f59e0b', '#0d9488', '#eab308', '#fef3c7', '#2563eb'];
          for (let row = 0; row < 3; row++) {
            const ry = sy + 42 + row * 30;
            ctx.fillStyle = '#2a1c10';
            ctx.fillRect(sx + 8, ry + 14, sw - 16, 5);
            for (let gx = sx + 14; gx < sx + sw - 22; gx += 18) {
              ctx.fillStyle = goods[(gx + row) % goods.length];
              ctx.fillRect(gx, ry, 12, 13);
            }
          }
          // Half-rolled metal shutter at top
          ctx.fillStyle = '#475569';
          ctx.fillRect(sx, sy, sw, 26);
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          for (let r = sy + 4; r < sy + 24; r += 6) ctx.fillRect(sx + 2, r, sw - 4, 2);
          // Glass display counter at bottom
          ctx.fillStyle = 'rgba(220,238,255,0.22)';
          ctx.fillRect(sx + 8, sy + sh - 32, sw - 16, 26);
        } else {
          // Ribbed painted rolling steel shutter
          ctx.fillStyle = i === 1 ? '#364152' : '#4a3f38';
          ctx.fillRect(sx, sy, sw, sh);
          for (let r = sy + 6; r < sy + sh; r += 9) {
            ctx.fillStyle = 'rgba(255,255,255,0.09)';
            ctx.fillRect(sx + 2, r, sw - 4, 2.5);
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(sx + 2, r + 4, sw - 4, 2);
          }
          ctx.fillStyle = '#1f2326';
          ctx.fillRect(sx + sw * 0.5 - 12, sy + sh - 18, 24, 6);
        }
      }
      continue;
    }

    const winCount = 3;
    const ww = 76;
    const wh = Math.min(92, fh * 0.54);
    const gap = (S - winCount * ww) / (winCount + 1);
    for (let i = 0; i < winCount; i++) {
      const wx = gap + i * (ww + gap);
      const wy = y0 + fh * 0.27;
      // Chajja (projecting sunshade slab) + deep drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(wx - 16, wy - 6, ww + 32, 18);
      ctx.fillStyle = trimHex;
      ctx.fillRect(wx - 16, wy - 14, ww + 32, 10);
      // Molded window surround
      ctx.fillStyle = trimHex;
      ctx.fillRect(wx - 8, wy - 6, ww + 16, wh + 16);
      // Center bay is arched carved wooden balcony door on floor 1
      if (f === 1 && i === 1) {
        ctx.fillStyle = '#4a2e19';
        ctx.fillRect(wx, wy, ww, wh + 10);
        ctx.strokeStyle = '#2d1a0d';
        ctx.lineWidth = 4;
        ctx.strokeRect(wx + 6, wy + 8, ww * 0.5 - 8, wh - 10);
        ctx.strokeRect(wx + ww * 0.5 + 2, wy + 8, ww * 0.5 - 8, wh - 10);
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(wx + ww * 0.5 - 6, wy + wh * 0.52, 4, 12);
        continue;
      }
      // Reflective tinted glass with diagonal sky reflection
      const wg = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      wg.addColorStop(0, '#2a4158');
      wg.addColorStop(0.45, '#0f1822');
      wg.addColorStop(1, '#314961');
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = 'rgba(215,235,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(wx + 6, wy + wh);
      ctx.lineTo(wx + 30, wy + 4);
      ctx.lineTo(wx + 48, wy + 4);
      ctx.lineTo(wx + 24, wy + wh);
      ctx.closePath();
      ctx.fill();
      // Subtle curtain hint
      ctx.fillStyle = i === 0 ? 'rgba(200,145,95,0.34)' : 'rgba(220,210,195,0.22)';
      ctx.fillRect(wx + 2, wy + 2, 16, wh - 4);
      // Security iron grille
      ctx.fillStyle = '#232220';
      ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
      ctx.fillRect(wx, wy + wh * 0.33, ww, 3);
      ctx.fillRect(wx, wy + wh * 0.66, ww, 3);
      // External split-AC unit next to upper corner window
      if (f === 0 && i === 2) {
        const ax = wx + ww + 12;
        const ay = wy + 18;
        if (ax + 40 < S - 22) {
          ctx.fillStyle = '#e5e2dc';
          ctx.fillRect(ax, ay, 36, 26);
          ctx.fillStyle = '#2d333b';
          ctx.beginPath();
          ctx.arc(ax + 12, ay + 13, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#9ca3af';
          ctx.fillRect(ax + 25, ay + 5, 7, 16);
        }
      }
    }
  }
  return cfg(c, maxAniso, 1, 1, true);
}

function createBuildingEmissive(maxAniso: number): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, S, S);

  const floors = 3;
  const fh = S / floors;
  // Glowing open ground-floor shopfront
  ctx.fillStyle = '#ffbe73';
  ctx.fillRect(38, 2 * fh + 66, 196, fh - 74);

  for (let f = 0; f < 2; f++) {
    const y0 = f * fh;
    const winCount = 3;
    const ww = 76;
    const wh = Math.min(92, fh * 0.54);
    const gap = (S - winCount * ww) / (winCount + 1);
    for (let i = 0; i < winCount; i++) {
      if (f === 1 && i === 1) continue;
      if ((f * 3 + i) % 2 === 0 || (f === 0 && i === 1)) {
        const wx = gap + i * (ww + gap);
        const wy = y0 + fh * 0.27;
        ctx.fillStyle = i % 2 === 0 ? '#ffb566' : '#ffe3b3';
        ctx.fillRect(wx + 4, wy + 4, ww - 8, wh - 8);
      }
    }
  }
  return cfg(c, maxAniso, 1, 1, true);
}

function createBuildingBump(maxAniso: number): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#828282';
  ctx.fillRect(0, 0, S, S);
  speckle(ctx, S, S, 11000, 0.25, true, 2);
  speckle(ctx, S, S, 11000, 0.25, false, 2);
  const fh = S / 3;
  for (let f = 0; f < 3; f++) {
    ctx.fillStyle = '#ececec';
    ctx.fillRect(0, f * fh, S, 16);
    if (f < 2) {
      const gap = (S - 3 * 76) / 4;
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#242424';
        ctx.fillRect(gap + i * (76 + gap), f * fh + fh * 0.27, 76, 90);
      }
    } else {
      ctx.fillStyle = '#383838';
      ctx.fillRect(34, f * fh + 36, 204, fh - 40);
      ctx.fillRect(274, f * fh + 36, 204, fh - 40);
    }
  }
  return cfg(c, maxAniso, 1, 1, false);
}

function createBuildingRough(maxAniso: number): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  // Matte limewash plaster base
  ctx.fillStyle = '#dcdcdc';
  ctx.fillRect(0, 0, S, S);
  const fh = S / 3;
  for (let f = 0; f < 2; f++) {
    const gap = (S - 3 * 76) / 4;
    for (let i = 0; i < 3; i++) {
      if (f === 1 && i === 1) continue;
      // Glossy glass windows!
      ctx.fillStyle = '#222222';
      ctx.fillRect(gap + i * (76 + gap), f * fh + fh * 0.27, 76, 90);
    }
  }
  // Semi-glossy painted steel shutters
  ctx.fillStyle = '#707070';
  ctx.fillRect(274, 2 * fh + 36, 204, fh - 40);
  return cfg(c, maxAniso, 1, 1, false);
}

function createCivicFacade(
  maxAniso: number,
  wallHex: string,
  trimHex: string,
  bandHex: string,
  arched = true,
  bays = 5,
): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, W, H);
  speckle(ctx, W, H, 5200, 0.11, false, 2);
  speckle(ctx, W, H, 3200, 0.09, true, 1.5);

  // Plinth stone base band
  ctx.fillStyle = bandHex;
  ctx.fillRect(0, H - 34, W, 34);
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 0, W, 22);
  ctx.fillRect(0, H * 0.48 - 6, W, 12);

  // Subtle horizontal sandstone courses
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let y = 32; y < H - 34; y += 22) ctx.fillRect(0, y, W, 2);

  const bw = W / bays;
  for (let i = 0; i < bays; i++) {
    const cx = i * bw + bw * 0.5;
    // Pilasters between bays
    ctx.fillStyle = trimHex;
    ctx.fillRect(i * bw - 4, 22, 8, H - 56);
    // Upper arched or rectangular window
    const ww = bw * 0.48;
    const wh = 62;
    const wx = cx - ww * 0.5;
    const wy = 40;
    ctx.fillStyle = trimHex;
    ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
    const wg = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
    wg.addColorStop(0, '#2a4158');
    wg.addColorStop(0.5, '#101822');
    wg.addColorStop(1, '#314c66');
    ctx.fillStyle = wg;
    if (arched) {
      ctx.beginPath();
      ctx.arc(cx, wy + ww * 0.45, ww * 0.5, Math.PI, 0);
      ctx.lineTo(wx + ww, wy + wh);
      ctx.lineTo(wx, wy + wh);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(wx, wy, ww, wh);
    }
    ctx.strokeStyle = 'rgba(220,235,250,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, wy + 6);
    ctx.lineTo(cx, wy + wh);
    ctx.stroke();

    // Lower grand arched colonnade or door bay
    const dy = H * 0.52;
    const dh = H - 34 - dy;
    ctx.fillStyle = arched ? '#22150e' : '#1b2838';
    if (arched) {
      ctx.beginPath();
      ctx.arc(cx, dy + ww * 0.48, ww * 0.56, Math.PI, 0);
      ctx.lineTo(cx + ww * 0.56, dy + dh);
      ctx.lineTo(cx - ww * 0.56, dy + dh);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(wx, dy + 8, ww, dh - 8);
    }
  }
  return cfg(c, maxAniso, 2, 1, true);
}

function createCarvedArchStone(maxAniso: number): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#c47b4e';
  ctx.fillRect(0, 0, S, S);
  speckle(ctx, S, S, 7200, 0.16, false, 2.2);
  speckle(ctx, S, S, 4800, 0.12, true, 1.8);
  // Ashlar sandstone blocks
  const rh = 64;
  const cw = 128;
  for (let r = 0; r < S / rh; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= S / cw; col++) {
      const sh = (Math.random() - 0.5) * 26;
      ctx.fillStyle = sh > 0 ? `rgba(255,232,200,${sh / 120})` : `rgba(48,22,10,${-sh / 110})`;
      ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      ctx.strokeStyle = 'rgba(65,30,14,0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(col * cw + off, r * rh, cw, rh);
    }
  }
  // Decorative carved lotus/diamond border frieze bands
  for (const fy of [64, 256, 448]) {
    ctx.fillStyle = '#ead7bc';
    ctx.fillRect(0, fy - 14, S, 28);
    ctx.fillStyle = '#8b3e22';
    for (let x = 16; x < S; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, fy - 9);
      ctx.lineTo(x + 9, fy);
      ctx.lineTo(x, fy + 9);
      ctx.lineTo(x - 9, fy);
      ctx.closePath();
      ctx.fill();
    }
  }
  return cfg(c, maxAniso, 1, 1, true);
}

function createWetGhatStone(maxAniso: number): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#877660';
  ctx.fillRect(0, 0, S, S);
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, 'rgba(182, 152, 114, 0.45)');
  g.addColorStop(0.65, 'rgba(54, 62, 42, 0.45)');
  g.addColorStop(1, 'rgba(30, 44, 30, 0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  speckle(ctx, S, S, 7000, 0.22, false, 2.2);
  for (let r = 0; r < 8; r++) {
    ctx.strokeStyle = 'rgba(25,22,16,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, r * 64);
    ctx.lineTo(S, r * 64);
    ctx.stroke();
  }
  return cfg(c, maxAniso, 3, 1, true);
}

function createCorrugatedTin(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#62707d';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x + 8, 0, 6, 256);
  }
  // Subtle monsoon rust streaks
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = 'rgba(130, 62, 34, 0.22)';
    ctx.fillRect(Math.random() * 256, Math.random() * 140, 12 + Math.random() * 24, 50 + Math.random() * 80);
  }
  return cfg(c, maxAniso, 2, 1, true);
}

function createStripedAwning(maxAniso: number, a: string, b: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? a : b;
    ctx.fillRect(x, 0, 32, 128);
  }
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.2)');
  g.addColorStop(1, 'rgba(255,255,255,0.08)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  return cfg(c, maxAniso, 2, 1, true);
}

function createMarigoldGarland(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 96);
  ctx.clearRect(0, 0, 512, 96);
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 4;
  for (let sx = 0; sx < 512; sx += 128) {
    ctx.beginPath();
    ctx.moveTo(sx, 14);
    ctx.quadraticCurveTo(sx + 64, 72, sx + 128, 14);
    ctx.stroke();
    for (let t = 0; t <= 1; t += 0.1) {
      const px = sx + t * 128;
      const py = 14 + Math.sin(t * Math.PI) * 32;
      ctx.fillStyle = Math.round(t * 10) % 2 === 0 ? '#f97316' : '#facc15';
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fill();
      if (Math.abs(t - 0.5) < 0.06) {
        ctx.fillStyle = '#166534';
        ctx.beginPath();
        ctx.ellipse(px, py + 18, 6, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(px, py + 32, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function createLeafClusterTexture(maxAniso: number): THREE.CanvasTexture {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.clearRect(0, 0, S, S);

  // Subtle twig stems
  ctx.strokeStyle = '#3b2c1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 240);
  ctx.quadraticCurveTo(122, 130, 128, 30);
  ctx.stroke();

  // Natural cluster of 70+ pointed neem/peepal leaves with sunlit variance
  for (let i = 0; i < 82; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.pow(Math.random(), 0.65) * 98;
    const lx = 128 + Math.cos(ang) * rad;
    const ly = 126 + Math.sin(ang) * rad * 0.9;
    const leafRot = ang + (Math.random() - 0.5) * 0.8;
    const len = 18 + Math.random() * 18;
    const wid = 7 + Math.random() * 7;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(leafRot);
    const shade = Math.random();
    ctx.fillStyle =
      shade > 0.72
        ? '#5b8a34'
        : shade > 0.42
          ? '#3e6e24'
          : shade > 0.16
            ? '#2f591c'
            : '#224214';
    ctx.beginPath();
    ctx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function createBarkPack(maxAniso: number) {
  const [c, ctx] = makeCanvas(256, 256);
  const [bc, bctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#4e3927';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const h = 18 + Math.random() * 44;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(30,20,12,0.5)' : 'rgba(110,85,60,0.4)';
    ctx.fillRect(x, y, 3, h);
    bctx.fillStyle = Math.random() > 0.5 ? '#303030' : '#c8c8c8';
    bctx.fillRect(x, y, 3, h);
  }
  return {
    barkTex: cfg(c, maxAniso, 1, 2, true),
    barkBump: cfg(bc, maxAniso, 1, 2, false),
  };
}

function createGrassBladeTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 16; i++) {
    const bx = 16 + Math.random() * 96;
    const topX = bx + (Math.random() - 0.5) * 34;
    const topY = 18 + Math.random() * 48;
    const g = ctx.createLinearGradient(bx, 128, topX, topY);
    g.addColorStop(0, '#3a4a22');
    g.addColorStop(1, Math.random() > 0.4 ? '#6e8c3b' : '#8a9142');
    ctx.strokeStyle = g;
    ctx.lineWidth = 4 + Math.random() * 3;
    ctx.beginPath();
    ctx.moveTo(bx, 128);
    ctx.quadraticCurveTo((bx + topX) * 0.5, 86, topX, topY);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  return tex;
}

function createRealisticFaceTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Warm North Indian skin tone gradient
  ctx.fillStyle = '#c48a5a';
  ctx.fillRect(0, 0, 256, 256);
  speckle(ctx, 256, 256, 1800, 0.05, false, 1.5);

  // Subtle cheekbone / forehead light shading
  const fg = ctx.createRadialGradient(128, 92, 12, 128, 118, 95);
  fg.addColorStop(0, 'rgba(245, 200, 160, 0.25)');
  fg.addColorStop(1, 'rgba(110, 62, 32, 0.28)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 0, 256, 256);

  // Beard stubble shadow along jawline
  const beard = ctx.createLinearGradient(0, 148, 0, 232);
  beard.addColorStop(0, 'rgba(28, 22, 18, 0)');
  beard.addColorStop(1, 'rgba(28, 22, 18, 0.42)');
  ctx.fillStyle = beard;
  ctx.fillRect(60, 148, 136, 84);

  // Thick realistic eyebrows
  ctx.fillStyle = '#191412';
  ctx.beginPath();
  ctx.ellipse(98, 96, 18, 4.5, -0.08, 0, Math.PI * 2);
  ctx.ellipse(158, 96, 18, 4.5, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Detailed eyes (sclera + dark brown iris + pupil + glint)
  for (const ex of [98, 158]) {
    ctx.fillStyle = '#f2ede6';
    ctx.beginPath();
    ctx.ellipse(ex, 114, 13, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d1c10';
    ctx.beginPath();
    ctx.arc(ex, 114, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c0a08';
    ctx.beginPath();
    ctx.arc(ex, 114, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 2, 112, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose shading
  ctx.fillStyle = 'rgba(95, 52, 26, 0.35)';
  ctx.beginPath();
  ctx.ellipse(128, 142, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 225, 195, 0.25)';
  ctx.fillRect(125, 110, 6, 28);

  // Styled Indian moustache
  ctx.fillStyle = '#191412';
  ctx.beginPath();
  ctx.ellipse(115, 160, 16, 4.8, -0.18, 0, Math.PI * 2);
  ctx.ellipse(141, 160, 16, 4.8, 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Natural lips
  ctx.fillStyle = '#925242';
  ctx.beginPath();
  ctx.ellipse(128, 173, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  return tex;
}

function createSignboard(
  maxAniso: number,
  bg: string,
  border: string,
  hindi: string,
  english: string,
  textColor = '#ffffff',
  accentColor = '#fde047',
  w = 512,
  h = 160,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // Subtle weathered metallic sheen
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = `700 ${Math.round(h * 0.34)}px "Noto Sans Devanagari", sans-serif`;
  ctx.fillText(hindi, w / 2, h * 0.39);
  ctx.fillStyle = accentColor;
  ctx.font = `700 ${Math.round(h * 0.21)}px "Barlow Condensed", sans-serif`;
  ctx.fillText(english.toUpperCase(), w / 2, h * 0.75);
  return cfg(c, maxAniso, 1, 1, true);
}

function createLicensePlate(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 64);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, 250, 58);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(6, 6, 30, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 13px sans-serif';
  ctx.fillText('IND', 9, 44);
  ctx.fillStyle = '#111827';
  ctx.font = '800 34px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UP 96 CK 2026', 142, 44);
  return cfg(c, maxAniso, 1, 1, true);
}

function createTruckArtTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 16;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 464, 208);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#991b1b';
  ctx.font = '800 54px "Barlow Condensed", sans-serif';
  ctx.fillText('HORN  OK  PLEASE', 256, 118);
  ctx.fillStyle = '#0f766e';
  ctx.font = '700 32px "Noto Sans Devanagari", sans-serif';
  ctx.fillText('शुभ  •  लाभ  •  भारत ट्रांसपोर्ट', 256, 185);
  return cfg(c, maxAniso, 1, 1, true);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(8, 6, 4, 0.78)');
  g.addColorStop(0.55, 'rgba(8, 6, 4, 0.38)');
  g.addColorStop(1, 'rgba(8, 6, 4, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTexturePack {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const asphalt = createAsphaltPack(maxAniso);
  const curbFoot = createCurbAndFootpath(maxAniso);
  const terrain = createTerrainDetailPack(maxAniso);
  const ghat = createStonePack(maxAniso, '#cbb08e', 'rgba(66,46,28,0.58)', 8, 4);
  const parikrama = createStonePack(maxAniso, '#c29368', 'rgba(62,38,20,0.58)', 6, 3);
  const temple = createStonePack(maxAniso, '#d28654', 'rgba(80,38,16,0.6)', 10, 5);
  const maratha = createStonePack(maxAniso, '#bd6f63', 'rgba(72,30,24,0.55)', 7, 4);
  const bark = createBarkPack(maxAniso);

  const buildingOchre = createBuildingFacade(maxAniso, '#bf854d', '#e8d5b8', 3, true);
  const buildingCream = createBuildingFacade(maxAniso, '#d4c6ae', '#8c7258', 3, false);
  const buildingPeach = createBuildingFacade(maxAniso, '#c28368', '#ead8c8', 3, true);
  const buildingMint = createBuildingFacade(maxAniso, '#6b8e84', '#dde5e1', 3, false);
  const buildingTerracotta = createBuildingFacade(maxAniso, '#965840', '#e0cab5', 3, true);
  const buildingEmissive = createBuildingEmissive(maxAniso);
  const buildingBump = createBuildingBump(maxAniso);
  const buildingRough = createBuildingRough(maxAniso);

  const civicStationTex = createCivicFacade(maxAniso, '#b96942', '#e9d8be', '#7b4630', true, 6);
  const civicPoliceTex = createCivicFacade(maxAniso, '#d6ceb8', '#1e3a8a', '#9c8c74', false, 5);
  const civicHospitalTex = createCivicFacade(maxAniso, '#dfd8ca', '#b91c1c', '#7c6f62', false, 6);
  const civicCollegeTex = createCivicFacade(maxAniso, '#a45438', '#e6d6bc', '#6e3724', true, 7);
  const carvedArchStone = createCarvedArchStone(maxAniso);
  const wetGhatStone = createWetGhatStone(maxAniso);
  const corrugatedTin = createCorrugatedTin(maxAniso);
  const stripedAwningRed = createStripedAwning(maxAniso, '#991b1b', '#f5ede0');
  const stripedAwningTeal = createStripedAwning(maxAniso, '#0f766e', '#f1f5f9');
  const marigoldGarland = createMarigoldGarland(maxAniso);

  const stationSign = createSignboard(maxAniso, '#facc15', '#1c1917', 'चित्रकूट धाम कर्वी', 'CHITRAKOOT DHAM KARWI', '#1c1917', '#7f1d1d', 768, 192);
  const busSign = createSignboard(maxAniso, '#1d4ed8', '#facc15', 'कर्वी बस अड्डा', 'UP ROADWAYS BUS STAND', '#ffffff', '#fde047');
  const policeSign = createSignboard(maxAniso, '#1e3a8a', '#dc2626', 'कोतवाली कर्वी थाना', 'UTTAR PRADESH POLICE', '#ffffff', '#f87171');
  const hospitalSign = createSignboard(maxAniso, '#f8fafc', '#dc2626', 'जिला अस्पताल चित्रकूट', 'DISTRICT HOSPITAL KARWI', '#b91c1c', '#1e293b');
  const collegeSign = createSignboard(maxAniso, '#7c2d12', '#fbbf24', 'चित्रकूट इंटर कॉलेज', 'EST. 1954 • KARWI', '#fef3c7', '#fbbf24');
  const petrolSign = createSignboard(maxAniso, '#ea580c', '#1d4ed8', 'इंडियन ऑयल पेट्रोल पंप', 'INDIANOIL • NH-35', '#ffffff', '#fde047');
  const truckArt = createTruckArtTexture(maxAniso);
  const licensePlate = createLicensePlate(maxAniso);

  const shopSigns: THREE.CanvasTexture[] = [
    createSignboard(maxAniso, '#b91c1c', '#fbbf24', 'राम मिष्ठान भंडार', 'PURE DESI GHEE SWEETS'),
    createSignboard(maxAniso, '#92400e', '#fde68a', 'बाबा चाय वाला', 'MASALA CHAI & SAMOSA'),
    createSignboard(maxAniso, '#0f766e', '#fef08a', 'कर्वी किराना स्टोर', 'GENERAL MERCHANT'),
    createSignboard(maxAniso, '#1e3a8a', '#38bdf8', 'शिवम मोबाइल वर्ल्ड', 'MOBILE & RECHARGE'),
    createSignboard(maxAniso, '#991b1b', '#f8fafc', 'चित्रकूट मेडिकल स्टोर', '24x7 CHEMIST'),
    createSignboard(maxAniso, '#7e22ce', '#facc15', 'हनुमान वस्त्रालय', 'SAREE & READYMADE'),
    createSignboard(maxAniso, '#c2410c', '#fed7aa', 'जय माँ भोजनालय', 'PURE VEG DHABA'),
    createSignboard(maxAniso, '#334155', '#f59e0b', 'बुंदेलखंड ऑटो पार्ट्स', 'BULLET & CAR SERVICE'),
  ];

  const leafCluster = createLeafClusterTexture(maxAniso);
  const grassBlade = createGrassBladeTexture(maxAniso);
  const faceTex = createRealisticFaceTexture(maxAniso);
  const contactShadow = createContactShadowTexture();

  const all: THREE.Texture[] = [
    asphalt.roadAsphalt,
    asphalt.roadBump,
    asphalt.roadRough,
    curbFoot.curbTexture,
    curbFoot.footpathTile,
    terrain.terrainDetail,
    terrain.terrainBump,
    parikrama.color,
    ghat.color,
    ghat.bump,
    temple.color,
    maratha.color,
    buildingOchre,
    buildingCream,
    buildingPeach,
    buildingMint,
    buildingTerracotta,
    buildingEmissive,
    buildingBump,
    buildingRough,
    civicStationTex,
    civicPoliceTex,
    civicHospitalTex,
    civicCollegeTex,
    carvedArchStone,
    wetGhatStone,
    corrugatedTin,
    stripedAwningRed,
    stripedAwningTeal,
    marigoldGarland,
    stationSign,
    busSign,
    policeSign,
    hospitalSign,
    collegeSign,
    petrolSign,
    truckArt,
    licensePlate,
    leafCluster,
    bark.barkTex,
    bark.barkBump,
    grassBlade,
    faceTex,
    contactShadow,
    ...shopSigns,
  ];

  return {
    roadAsphalt: asphalt.roadAsphalt,
    roadBump: asphalt.roadBump,
    roadRough: asphalt.roadRough,
    curbTexture: curbFoot.curbTexture,
    footpathTile: curbFoot.footpathTile,
    terrainDetail: terrain.terrainDetail,
    terrainBump: terrain.terrainBump,
    parikramaStone: parikrama.color,
    sandstoneGhat: ghat.color,
    sandstoneBump: ghat.bump,
    templeCarved: temple.color,
    marathaPink: maratha.color,
    buildingOchre,
    buildingCream,
    buildingPeach,
    buildingMint,
    buildingTerracotta,
    buildingEmissive,
    buildingBump,
    buildingRough,
    civicStationTex,
    civicPoliceTex,
    civicHospitalTex,
    civicCollegeTex,
    carvedArchStone,
    wetGhatStone,
    corrugatedTin,
    stripedAwningRed,
    stripedAwningTeal,
    marigoldGarland,
    stationSign,
    busSign,
    policeSign,
    hospitalSign,
    collegeSign,
    petrolSign,
    truckArt,
    licensePlate,
    shopSigns,
    leafCluster,
    barkTex: bark.barkTex,
    barkBump: bark.barkBump,
    grassBlade,
    faceTex,
    contactShadow,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}
