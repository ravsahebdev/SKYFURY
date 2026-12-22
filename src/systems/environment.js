import { GAME_CONFIG } from '../config/gameConfig.js';
import { assetRegistry } from '../utils/assetRegistry.js';

// Jin worlds ki asli tasveerein (AI art) hain, unki settings yaha hain.
//   speed        : pipes ki speed ka kitna hissa (1 = pipes jitni tez, 0.12 = bahut dheere)
//   scale        : tasveer kitni badi dikhe (0.5 = aadhi)
//   anchorBottom : tasveer ka neeche ka hissa zameen ke andar kitna chhupe (px)
//   hide         : purani banawati (triangle wali) layers jo is world me nahi chahiye
const WORLD_ART = {
  morning: {
    mountains_far: { speed: 0.12, scale: 0.85, anchorBottom: 28 },
    ground: { speed: 1, scale: 0.5 },
    hide: ['mountains_near', 'trees_far', 'trees_near'],
  },
  midnight: {
    mountains_far: { speed: 0.15, scale: 0.5, anchorBottom: 20 },
    ground: { speed: 1, scale: 0.5 },
    hide: ['mountains_near', 'trees_far', 'trees_near'],
  },
  evening: {
    mountains_far: { speed: 0.15, scale: 0.7, anchorBottom: 20 },
    ground: { speed: 1, scale: 0.45 },
    hide: ['mountains_near', 'trees_far', 'trees_near'],
  },
};


// ---------- Asli jaisa Sun / Moon (weather app wali animation) ----------
// Sun  : glow saans leta hai (scale 1 -> 1.07, 7s) + kiranen 25s me ek chakkar ghoomti hain
// Moon : 2.8s me upar-neeche tairta hai + halki saans + do chhote tare jhilmilate hain
const SUN_LOOKS = {
  morning: { glow: '255,190,0', core: ['#FFFBE0', '#FFE066', '#FFB800', '#FF9500'], ray: ['#FFE27A', '#FFA800'] },
  evening: { glow: '255,110,20', core: ['#FFF1C2', '#FFC24A', '#FF7A18', '#E8450C'], ray: ['#FFB347', '#FF6A00'] },
};

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function buildSunSprites(look) {
  const S = 512, C = S / 2;
  // 1) glow: bada narm chamak wala gola
  const glow = makeCanvas(S);
  let g = glow.getContext('2d');
  let gr = g.createRadialGradient(C, C, 0, C, C, C);
  gr.addColorStop(0, `rgba(${look.glow},0.80)`);
  gr.addColorStop(0.25, `rgba(${look.glow},0.45)`);
  gr.addColorStop(0.55, `rgba(${look.glow},0.12)`);
  gr.addColorStop(1, `rgba(${look.glow},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);

  // 2) rays: 16 patli kiranen (lambi/chhoti baari-baari)
  const rays = makeCanvas(S);
  g = rays.getContext('2d');
  g.translate(C, C);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const long = i % 2 === 0;
    const inner = 60, outer = long ? 180 : 130, half = long ? 0.085 : 0.07;
    const a = (i / n) * Math.PI * 2;
    g.save();
    g.rotate(a);
    const lg = g.createLinearGradient(inner, 0, outer, 0);
    lg.addColorStop(0, look.ray[1]);
    lg.addColorStop(1, 'rgba(255,200,60,0)');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(inner, -inner * half);
    g.lineTo(outer, 0);
    g.lineTo(inner, inner * half);
    g.closePath();
    g.fill();
    g.restore();
  }

  // 3) core: sooraj ki gend (beech chamkila, kinare gehre)
  const core = makeCanvas(S);
  g = core.getContext('2d');
  gr = g.createRadialGradient(C - 14, C - 16, 4, C, C, 92);
  gr.addColorStop(0, look.core[0]);
  gr.addColorStop(0.35, look.core[1]);
  gr.addColorStop(0.8, look.core[2]);
  gr.addColorStop(1, look.core[3]);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(C, C, 88, 0, Math.PI * 2);
  g.fill();
  // kinare par halki narm line
  g.strokeStyle = 'rgba(255,240,190,0.55)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(C, C, 86, 0, Math.PI * 2);
  g.stroke();
  return { glow, rays, core, S };
}

// Chaand ki asli jaisi satah: sirf EK baar pixel-by-pixel banti hai (noise + maria + craters + rays), phir cache.
// Har frame me bas drawImage hota hai.
function buildMoonSprites() {
  const S = 384, C = S / 2; // S = logical size; per-frame code isi se size nikalta hai (badla nahi)
  const glow = makeCanvas(S);
  let g = glow.getContext('2d');
  const gr = g.createRadialGradient(C, C, 0, C, C, C);
  gr.addColorStop(0, 'rgba(190,205,255,0.46)');
  gr.addColorStop(0.3, 'rgba(160,182,255,0.18)');
  gr.addColorStop(0.65, 'rgba(150,175,255,0.05)');
  gr.addColorStop(1, 'rgba(150,175,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);

  // body: 448px canvas (high-DPI phones ke liye sharp: chaand ~196px, screen par ~171 device px). Radius wahi 84/384 hissa => screen par size same
  const B = 448, BC = B / 2, R = 84 * (B / S);
  const body = makeCanvas(B);
  g = body.getContext('2d');
  const img = g.createImageData(B, B);
  const px = img.data;

  // chhota value-noise (seeded, har baar same)
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => { // 3 octaves (narm, bade patterns ke liye kaafi)
    return (0.5 * noise(x, y) + 0.25 * noise(x * 2.03, y * 2.03) + 0.125 * noise(x * 4.1, y * 4.1)) / 0.875;
  };
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  // maria (dark patches) – asli near side jaise: [lon, lat, radiusLon, radiusLat] degrees
  const MARIA = [
    [-54, 12, 30, 38], [-16, 33, 23, 16], [18, 27, 12, 11], [31, 7, 16, 12], [59, 16, 8, 7],
    [51, -6, 9, 13], [35, -15, 8, 7], [-16, -19, 15, 11], [-39, -24, 8, 8], [3, 12, 9, 6],
    [4, 56, 30, 7], [-28, -6, 15, 10], [8, 20, 10, 8],
  ];
  // craters: [lon, lat, radius(deg), rays: [count, length, strength] ya null, floorDark]
  const CRATERS = [
    [-11, -43, 4.5, [12, 9, 0.6], 0.06],  // Tycho
    [-20, 10, 4.5, [10, 6, 0.3], 0.08],  // Copernicus
    [-38, 8, 2.5, [8, 4, 0.2], 0.06],    // Kepler
    [-47, 24, 2.6, null, 0],             // Aristarchus (chamkila)
    [-9, 51, 4.5, null, 0.16],           // Plato (dark floor)
    [-14, -58, 7, null, 0.08],           // Clavius
    [-68, -5, 6, null, 0.16],            // Grimaldi
    [61, -9, 4.5, null, 0.08],           // Langrenus
    [26, -11, 4.5, null, 0.08],          // Theophilus
  ];
  for (let i = 0; i < 14; i++) {         // chhote random craters
    CRATERS.push([(hash(i, 7) - 0.5) * 150, (hash(i, 11) - 0.5) * 140, 1.3 + hash(i, 13) * 1.6, null, 0.05]);
  }
  for (const c of CRATERS) {             // rays ki dishayein pehle se (unit vectors, barabar doori + thoda jitter)
    if (c[3]) {
      const n = c[3][0], seed = Math.round(c[0] * 10), dirs = [];
      for (let k = 0; k < n; k++) {
        const a = ((k + (hash(k, seed) - 0.5) * 0.6) / n) * Math.PI * 2;
        dirs.push(Math.cos(a), Math.sin(a));
      }
      c[5] = dirs;
    }
  }
  // hot loop ke liye flat arrays (tez)
  const NM = MARIA.length, NC = CRATERS.length;
  const mL = MARIA.map((m) => m[0]), mT = MARIA.map((m) => m[1]), mRL = MARIA.map((m) => 1 / m[2]), mRT = MARIA.map((m) => 1 / m[3]);
  const cL = CRATERS.map((c) => c[0]), cT = CRATERS.map((c) => c[1]), cR = CRATERS.map((c) => c[2]);
  const cDark = CRATERS.map((c) => c[4]);
  const cReach = CRATERS.map((c) => c[2] * 1.3);
  // screen-space center + reach (projection sirf chhota karta hai, isliye ye safe upper bound hai)
  const cSX = CRATERS.map((c) => Math.cos(c[1] / 57.2958) * Math.sin(c[0] / 57.2958));
  const cSY = CRATERS.map((c) => -Math.sin(c[1] / 57.2958));
  const cSR = cReach.map((r) => r / 57.2958 + 0.02);
  const active = new Int32Array(NC);

  const DEG = 180 / Math.PI;
  const LX = -0.66, LY = -0.75;                  // roshni upar-baayein se (screen 2D)
  const L3 = [-0.36, -0.41, 0.84];               // 3D light (sphere shading)
  const HL = [214, 216, 220], MA = [148, 154, 168]; // highlands / maria (thanda grey, halka neela, kam contrast)
  const y0 = Math.floor(BC - R - 1), y1 = Math.ceil(BC + R + 1);

  for (let py = y0; py < y1; py++) {
    // is row ko chhoone wale craters hi dekho (baaki skip = tez)
    const yRow = (py + 0.5 - BC) / R;
    let nA = 0;
    for (let ci = 0; ci < NC; ci++) if (Math.abs(yRow - cSY[ci]) <= cSR[ci]) active[nA++] = ci;
    for (let pxi = y0; pxi < y1; pxi++) {
      const x = (pxi + 0.5 - BC) / R, y = (py + 0.5 - BC) / R;
      const r = Math.sqrt(x * x + y * y);
      const alpha = Math.min(1, (1 - r) * R + 0.5); // kinara anti-aliased
      if (alpha <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - r * r));
      const lat = Math.asin(Math.max(-1, Math.min(1, -y))), cosLat = Math.cos(lat);
      const latD = lat * DEG, lonD = Math.atan2(x, z) * DEG;

      // maria mask (noise se kinare tedhe-medhe)
      const warp = (fbm(lonD * 0.045 + 50, latD * 0.045 + 20) - 0.5) * 1.1;
      let mare = 0;
      for (let m = 0; m < NM; m++) {
        const dx = (lonD - mL[m]) * mRL[m], dy = (latD - mT[m]) * mRT[m];
        const t = 1 - smooth(0.35, 1.25, Math.sqrt(dx * dx + dy * dy) + warp);
        mare = mare + t - mare * t; // narm jod (blobs aapas me ghul jaate hain)
      }
      const n1 = fbm(lonD * 0.09 + 10, latD * 0.09 + 3);
      mare *= 0.7 + 0.45 * n1;
      if (mare > 1) mare = 1;

      // craters
      let shade = 0;
      for (let a = 0; a < nA; a++) {
        const ci = active[a];
        if (Math.abs(x - cSX[ci]) > cSR[ci]) continue;
        const dLat = latD - cT[ci];
        const reach = cReach[ci];
        if (dLat > reach || dLat < -reach) continue;
        const dLon = (lonD - cL[ci]) * cosLat;
        if (dLon > reach || dLon < -reach) continue;
        const cr = cR[ci], floorDark = cDark[ci];
        const dist = Math.sqrt(dLon * dLon + dLat * dLat) / cr;
        if (dist < 1.3) {
          const inv = 1 / (dist * cr + 1e-6);
          const toLight = dLon * inv * LX + (-dLat * inv) * LY;
          if (dist < 1) {
            shade -= floorDark * (1 - 0.4 * dist * dist);                       // gehra farsh
            shade -= 0.24 * Math.max(0, toLight) * smooth(0.4, 0.97, dist);     // roshni wali taraf ki andar ki deewar = parchhai
            shade += 0.12 * Math.max(0, -toLight) * smooth(0.5, 0.97, dist);    // samne wali deewar chamakti hai
            if (!floorDark) shade += 0.18 * (1 - dist);                          // Aristarchus jaisa chamkila
          } else {
            const rim = 1 - Math.abs(dist - 1.08) / 0.2;                         // halka ujla rim
            if (rim > 0) shade += rim * (0.08 + 0.06 * toLight);
          }
        }
      }

      // rang: highlands/maria mix + halki brightness variation + dana (grain)
      const grain = 0.96 + 0.08 * noise(lonD * 0.7 + 3, latD * 0.7 + 9);
      const vary = (0.9 + 0.2 * n1) * grain;
      // sphere shading: halki si shading (shadow kam rakhi hai taaki chaand saaf dikhe)
      const ndl = Math.max(0, x * L3[0] + y * L3[1] + z * L3[2]);
      const sphere = (0.86 + 0.14 * Math.sqrt(Math.sqrt(z))) * (0.96 + 0.05 * ndl);
      const k = (1 + shade) * vary * sphere;
      const i4 = (py * B + pxi) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const v = (HL[ch] + (MA[ch] - HL[ch]) * mare) * k;
        px[i4 + ch] = v > 255 ? 255 : v;
      }
      px[i4 + 3] = alpha * 255;
    }
  }
  g.putImageData(img, 0, 0);

  // chamkili rays (Tycho / Copernicus / Kepler): ek hi baar patli fading dhaariyan, sirf chaand ke upar (source-atop)
  g.globalCompositeOperation = 'source-atop';
  for (const c of CRATERS) {
    if (!c[3]) continue;
    const lo = c[0] / DEG, la = c[1] / DEG, len = c[3][1], str = c[3][2];
    const sx = BC + Math.cos(la) * Math.sin(lo) * R, sy = BC - Math.sin(la) * R;
    const fx = (Math.cos(lo) * R) / DEG, fy = (Math.cos(la) * R) / DEG; // px per degree (kinare par chhota)
    const crx = c[2] * fx, cry = c[2] * fy, crm = (crx + cry) / 2;
    const hg = g.createRadialGradient(sx, sy, crm, sx, sy, crm * 2.8); // rim ke bahar halka ujla ghera
    hg.addColorStop(0, `rgba(248,250,255,${0.45 * str})`);
    hg.addColorStop(1, 'rgba(248,250,255,0)');
    g.fillStyle = hg;
    g.fillRect(sx - crm * 3, sy - crm * 3, crm * 6, crm * 6);
    const dirs = c[5];
    for (let j = 0; j < dirs.length; j += 2) {
      const dx = dirs[j], dy = -dirs[j + 1];
      const bx = sx + dx * crx, by = sy + dy * cry;                       // rim se shuru
      const ex = sx + dx * crx * len * (0.7 + 0.3 * hash(j, 99)), ey = sy + dy * cry * len * (0.7 + 0.3 * hash(j, 99));
      const w = crm * 0.32, nl = Math.hypot(ey - by, ex - bx) || 1;
      const ox = (-(ey - by) / nl) * w, oy = ((ex - bx) / nl) * w;
      const lg = g.createLinearGradient(bx, by, ex, ey);
      lg.addColorStop(0, `rgba(248,250,255,${0.55 * str})`);
      lg.addColorStop(1, 'rgba(248,250,255,0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(bx + ox, by + oy);
      g.lineTo(ex, ey);
      g.lineTo(bx - ox, by - oy);
      g.closePath();
      g.fill();
    }
  }
  g.globalCompositeOperation = 'source-over';
  return { glow, body, S };
}

const _celestialCache = {};

// Midnight sky ke liye 10 chhote fixed stars (sirf TOP hisse me): [xFrac, yFrac, radiusPx, periodSec, phaseSec]
// Score 20 par 2, 40 par 4, 60 par 6, 80 par 8, 100+ par 10 stars dheere-dheere aate-jaate hain.
const NIGHT_STARS = [
  [0.08, 0.08, 1.2, 4.6, 0.2],
  [0.62, 0.11, 1.1, 5.4, 2.3],
  [0.24, 0.06, 1.0, 5.0, 1.1],
  [0.50, 0.17, 1.3, 4.8, 3.4],
  [0.16, 0.19, 1.1, 6.0, 0.8],
  [0.37, 0.12, 1.0, 4.4, 2.7],
  [0.92, 0.07, 1.2, 5.6, 1.6],
  [0.31, 0.21, 1.1, 5.2, 4.0],
  [0.68, 0.20, 1.0, 4.9, 0.5],
  [0.06, 0.16, 1.2, 5.8, 3.0],
];

function buildStarGlow() {
  const S = 32, C = S / 2;
  const c = makeCanvas(S);
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(C, C, 0, C, C, C);
  gr.addColorStop(0, 'rgba(235,244,255,0.65)');
  gr.addColorStop(0.35, 'rgba(180,210,255,0.22)');
  gr.addColorStop(1, 'rgba(180,210,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);
  return c;
}

export class Environment {
  constructor(worldId) {
    this.worldId = worldId;
    this.layers = [];
    this.worldConfig = GAME_CONFIG.worlds[worldId] || GAME_CONFIG.worlds.morning;
    this.time = 0;
    this.score = 0;
    this._initLayers();
  }

  setScore(score) {
    this.score = Math.max(0, score || 0);
  }

  _initLayers() {
    const manifest = GAME_CONFIG.assetManifest.worlds[this.worldId];
    if (!manifest) return;

    const isMorning = this.worldId === 'morning';
    const isEvening = this.worldId === 'evening';
    const isMidnight = this.worldId === 'midnight';

    const layerConfigs = [
      { key: 'sky', speed: 0, y: 0.5, scale: 1, type: 'sky', repeat: false, fixed: true },
      { key: 'sun', speed: 0, y: 0.12, scale: 1, type: 'celestial', repeat: false, fixed: true, condition: isMorning },
      { key: 'sun', speed: 0, y: 0.12, scale: 1, type: 'celestial', repeat: false, fixed: true, condition: isEvening },
      { key: 'moon', speed: 0, y: 0.12, scale: 1, type: 'celestial', repeat: false, fixed: true, condition: isMidnight },
      { key: 'clouds_1', speed: 0.03, y: 0.2, scale: 1, type: 'clouds', repeat: true },
      { key: 'clouds_2', speed: 0.06, y: 0.3, scale: 0.8, type: 'clouds', repeat: true },
      { key: 'mountains_far', speed: 0.15, y: 0.65, scale: 1, type: 'mountains', repeat: true },
      { key: 'mountains_near', speed: 0.3, y: 0.72, scale: 1, type: 'mountains', repeat: true },
      { key: 'trees_far', speed: 0.5, y: 0.82, scale: 1, type: 'trees', repeat: true },
      { key: 'trees_near', speed: 0.75, y: 0.88, scale: 1, type: 'trees', repeat: true },
      { key: 'ground', speed: 1, y: 0.95, scale: 1, type: 'ground', repeat: true },
    ];

    const art = WORLD_ART[this.worldId];

    for (const baseConfig of layerConfigs) {
      if (baseConfig.condition === false) continue;
      if (art?.hide?.includes(baseConfig.key)) continue;
      const config = { ...baseConfig, ...(art?.[baseConfig.key] || {}) };

      let img = null;
      if (config.key !== 'sky') {
        const imgKey = `world_${this.worldId}_${config.key}`;
        img = assetRegistry.getImage(imgKey);
      } else {
        const imgKey = `world_${this.worldId}_bg`;
        img = assetRegistry.getImage(imgKey);
      }

      if (!img) {
        img = this._createPlaceholder(config.key, this.worldId);
      }

      this.layers.push({
        ...config,
        image: img,
        x: 0,
      });
    }
  }

  // Image size is read lazily because an <img> may not be loaded yet (width 0).
  _getLayerSize(layer) {
    const img = layer.image;
    const w = img?.naturalWidth || img?.width || 0;
    const h = img?.naturalHeight || img?.height || 0;
    // poore pixel me round: tile ki chaudai decimal ho to jod par tile hilte (vibrate) dikhte hain
    return { w: Math.round(w * layer.scale), h: Math.round(h * layer.scale) };
  }

  _groundHeight() {
    const ground = this.layers.find((l) => l.type === 'ground');
    return ground ? (this._getLayerSize(ground).h || 60) : 60;
  }

  _createPlaceholder(key, worldId) {
    const _worldConfig = GAME_CONFIG.worlds[worldId] || GAME_CONFIG.worlds.morning;
    const colors = {
      morning: {
        sky: ['#87CEEB', '#E0F6FF'],
        sun: '#FFD700',
        cloud: '#FFFFFF',
        mountainFar: '#4A7C59',
        mountainNear: '#3D6B4A',
        treeFar: '#2D5A27',
        treeNear: '#3A7D32',
        ground: '#8FBC8F',
      },
      midnight: {
        sky: ['#0D1B2A', '#1B2A4A'],
        moon: '#F5F5DC',
        star: '#FFFFFF',
        cloud: '#2C3E50',
        mountainFar: '#1A2A3A',
        mountainNear: '#0F1A2A',
        treeFar: '#0D2B1A',
        treeNear: '#1A3D2A',
        ground: '#1B3A2A',
      },
      evening: {
        sky: ['#FF6B35', '#F7931E'],
        sun: '#FF4500',
        cloud: '#FFB347',
        mountainFar: '#4A2C2A',
        mountainNear: '#3D1F1D',
        treeFar: '#2D1B1B',
        treeNear: '#3D2A2A',
        ground: '#8B4513',
      },
    };

    const c = colors[worldId] || colors.morning;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    switch (key) {
      case 'sky':
        canvas.width = 800;
        canvas.height = 600;
        const grad = ctx.createLinearGradient(0, 0, 0, 600);
        grad.addColorStop(0, c.sky[0]);
        grad.addColorStop(1, c.sky[1]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 800, 600);
        break;

      case 'sun':
        canvas.width = 120;
        canvas.height = 120;
        ctx.beginPath();
        const sunGrad = ctx.createRadialGradient(60, 60, 0, 60, 60, 60);
        sunGrad.addColorStop(0, '#FFF8DC');
        sunGrad.addColorStop(0.5, c.sun);
        sunGrad.addColorStop(1, 'rgba(255, 215, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.arc(60, 60, 60, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'moon':
        canvas.width = 100;
        canvas.height = 100;
        ctx.beginPath();
        const moonGrad = ctx.createRadialGradient(50, 50, 0, 50, 50, 50);
        moonGrad.addColorStop(0, '#FFF8DC');
        moonGrad.addColorStop(0.5, '#E8E8E8');
        moonGrad.addColorStop(1, 'rgba(245, 245, 220, 0)');
        ctx.fillStyle = moonGrad;
        ctx.arc(50, 50, 50, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'clouds':
        canvas.width = 800;
        canvas.height = 200;
        ctx.fillStyle = c.cloud + 'CC';
        for (let i = 0; i < 4; i++) {
          const x = (i * 200) + 50;
          const y = 30 + Math.sin(i * 1.5) * 40;
          ctx.beginPath();
          ctx.ellipse(x, y, 100, 40, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(x + 40, y - 10, 60, 30, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(x - 40, y - 10, 50, 25, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;

      case 'mountains_far':
        canvas.width = 800;
        canvas.height = 300;
        ctx.fillStyle = c.mountainFar;
        ctx.beginPath();
        ctx.moveTo(0, 300);
        for (let x = 0; x <= 800; x += 20) {
          const y = 300 - (Math.sin(x * 0.01) * 50 + 80);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(800, 300);
        ctx.closePath();
        ctx.fill();
        break;

      case 'mountains_near':
        canvas.width = 800;
        canvas.height = 300;
        ctx.fillStyle = c.mountainNear;
        ctx.beginPath();
        ctx.moveTo(0, 300);
        for (let x = 0; x <= 800; x += 20) {
          const y = 300 - (Math.sin(x * 0.015 + 1) * 60 + 120);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(800, 300);
        ctx.closePath();
        ctx.fill();
        break;

      case 'trees_far':
        canvas.width = 800;
        canvas.height = 200;
        ctx.fillStyle = c.treeFar;
        for (let x = 20; x < 800; x += 70) {
          const h = 80 + Math.sin(x * 0.02) * 20;
          ctx.beginPath();
          ctx.moveTo(x, 200);
          ctx.lineTo(x - 15, 200 - h);
          ctx.lineTo(x + 15, 200 - h);
          ctx.closePath();
          ctx.fill();
          ctx.fillRect(x - 3, 200 - h, 6, h);
        }
        break;

      case 'trees_near':
        canvas.width = 800;
        canvas.height = 200;
        ctx.fillStyle = c.treeNear;
        for (let x = 40; x < 800; x += 60) {
          const h = 100 + Math.sin(x * 0.018 + 0.5) * 25;
          ctx.beginPath();
          ctx.moveTo(x, 200);
          ctx.lineTo(x - 18, 200 - h);
          ctx.lineTo(x + 18, 200 - h);
          ctx.closePath();
          ctx.fill();
          ctx.fillRect(x - 4, 200 - h, 8, h);
        }
        break;

      case 'ground':
        canvas.width = 800;
        canvas.height = 100;
        ctx.fillStyle = c.ground;
        ctx.fillRect(0, 0, 800, 100);
        ctx.fillStyle = this._darkenColor(c.ground, 0.15);
        for (let i = 0; i < 20; i++) {
          const x = i * 40;
          ctx.beginPath();
          ctx.arc(x, 20, 5 + Math.sin(i) * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
    }

    // Return the canvas itself: it has a real width/height immediately and is
    // drawable with drawImage. (new Image() + dataURL has width 0 until it loads.)
    return canvas;
  }

  _darkenColor(color, factor) {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.floor(parseInt(hex.substr(0, 2), 16) * (1 - factor)));
    const g = Math.max(0, Math.floor(parseInt(hex.substr(2, 2), 16) * (1 - factor)));
    const b = Math.max(0, Math.floor(parseInt(hex.substr(4, 2), 16) * (1 - factor)));
    return `rgb(${r}, ${g}, ${b})`;
  }

  setWorld(worldId) {
    this.worldId = worldId;
    this.worldConfig = GAME_CONFIG.worlds[worldId] || GAME_CONFIG.worlds.morning;
    this.layers = [];
    this._initLayers();
  }

  update(dt, gameSpeed) {
    this.time += dt;

    for (const layer of this.layers) {
      if (layer.repeat && !layer.fixed) {
        layer.x -= gameSpeed * layer.speed * dt;
        const { w: scaledWidth } = this._getLayerSize(layer);

        if (scaledWidth > 0 && layer.x <= -scaledWidth) {
          layer.x += scaledWidth;
        }
      }

      if (layer.type === 'clouds') {
        layer.yOffset = Math.sin(this.time * 0.3 + layer.x * 0.005) * 8;
      }
    }
  }

  render(ctx, canvasWidth, canvasHeight) {
    this.renderBackground(ctx, canvasWidth, canvasHeight);
    this.renderGround(ctx, canvasWidth, canvasHeight);
  }

  renderBackground(ctx, canvasWidth, canvasHeight) {
    const renderOrder = ['sky', 'celestial', 'clouds', 'mountains', 'trees'];
    this._renderLayerTypes(ctx, canvasWidth, canvasHeight, renderOrder);
  }

  renderGround(ctx, canvasWidth, canvasHeight) {
    this._renderLayerTypes(ctx, canvasWidth, canvasHeight, ['ground']);
  }

  // Sun / Moon ko animation ke saath seedha canvas par banata hai (image ki zarurat nahi)
  _drawCelestial(ctx, layer, canvasWidth, canvasHeight) {
    const t = performance.now() / 1000;
    const isSun = layer.key === 'sun';
    const isEveningSun = isSun && this.worldId === 'evening';
    const cx = isEveningSun ? canvasWidth * 0.7 : canvasWidth * 0.85;      // left-right (0.5 = beech, 0.82 = right)
    const cy = isEveningSun ? canvasHeight * 0.70 : canvasHeight * 0.12 + 40; // upar-neeche (bada number = aur neeche)

    if (isSun) {
      const key = `sun_${this.worldId}`;
      const sp = (_celestialCache[key] ||= buildSunSprites(SUN_LOOKS[this.worldId] || SUN_LOOKS.morning));
      const k = 0.37; // sooraj ka size: evening me bada karna ho to isEveningSun ? 0.5 : 0.37
      const breath = isEveningSun ? 1 : 1 + 0.07 * (0.5 - 0.5 * Math.cos((t / 7) * Math.PI * 2));
      const full = sp.S * k * breath;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.drawImage(sp.glow, -full * 0.9, -full * 0.9, full * 1.8, full * 1.8);
      if (!isEveningSun) {
        ctx.rotate((t / 25) * Math.PI * 2);
        ctx.drawImage(sp.rays, -full / 2, -full / 2, full, full);
        ctx.rotate(-(t / 25) * Math.PI * 2);
      }
      ctx.drawImage(sp.core, -full / 2, -full / 2, full, full);
      ctx.restore();
    } else {
      // Score ke hisaab se top par chhote fixed stars: 20 pipes -> 2, 40 -> 4, ..., 100+ -> 10
      const visibleStars = Math.min(NIGHT_STARS.length, Math.floor(this.score / 20) * 2);
      if (visibleStars > 0) {
        const starGlow = (_celestialCache.starGlow ||= buildStarGlow());
        ctx.save();
        for (let i = 0; i < visibleStars; i++) {
          const [fx, fy, r, period, phase] = NIGHT_STARS[i];
          const raw = 0.5 - 0.5 * Math.cos(((t + phase) / period) * Math.PI * 2);
          const w = raw * raw; // smooth fade-out -> fade-in (aate-jaate rahe)
          if (w < 0.03) continue;
          const sx = canvasWidth * fx;
          const sy = canvasHeight * fy;
          const gSize = r * (5.5 + 1.5 * w);
          ctx.globalAlpha = 0.42 * w;
          ctx.drawImage(starGlow, sx - gSize / 2, sy - gSize / 2, gSize, gSize);
          ctx.fillStyle = '#EAF2FF';
          ctx.globalAlpha = 0.62 * w;
          ctx.beginPath();
          ctx.arc(sx, sy, r * (0.8 + 0.2 * w), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const sp = (_celestialCache.moon ||= buildMoonSprites());
      const phase = (t % 2.8) / 2.8;
      const wave = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2); // 0 -> 1 -> 0
      const k = 0.34; // chaand ka size (~57px)
      const full = sp.S * k * (1 + 0.05 * wave);
      const my = cy - 5 * wave;
      ctx.save();
      ctx.translate(cx, my);
      ctx.globalAlpha = 0.75 + 0.25 * wave;
      ctx.drawImage(sp.glow, -full * 0.85, -full * 0.85, full * 1.7, full * 1.7);
      ctx.globalAlpha = 1;
      ctx.drawImage(sp.body, -full / 2, -full / 2, full, full);
      ctx.restore();
      // do chhote tare (1.6s me halki jhilmil, kam glow)
      const stars = [[-38, -32, 0.2], [36, -24, 0.8]];
      ctx.save();
      ctx.fillStyle = '#DCE8FF';
      for (const [dx, dy, delay] of stars) {
        const p = (((t + delay) % 3.2) / 1.6);
        const w = p <= 1 ? p : 2 - p; // alternate
        ctx.globalAlpha = 0.18 + 0.34 * w;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 1.4 * (0.75 + 0.25 * w), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _renderLayerTypes(ctx, canvasWidth, canvasHeight, types) {
    for (const type of types) {
      const layersOfType = this.layers.filter(l => l.type === type);

      for (const layer of layersOfType) {
        if (layer.type === 'celestial') {
          this._drawCelestial(ctx, layer, canvasWidth, canvasHeight);
          continue;
        }
        if (!layer.image) continue;

        const { w: scaledWidth, h: scaledHeight } = this._getLayerSize(layer);
        // Image not loaded / broken path -> width 0 would make the tile loop
        // below run forever (canvasWidth / 0 = Infinity) and freeze the page.
        if (!(scaledWidth > 0) || !(scaledHeight > 0)) {
          if (layer.type === 'sky') {
            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          }
          continue;
        }
        ctx.save();
        // asli tasveerein smooth dikhni chahiye (engine ne smoothing band rakhi hai)
        ctx.imageSmoothingEnabled = true;
        let y = canvasHeight * layer.y + (layer.yOffset || 0) - scaledHeight / 2;
        if (layer.type === 'ground') {
          y = canvasHeight - scaledHeight;
        } else if (layer.anchorBottom !== undefined) {
          // pahad zameen ke upar khade hon, neeche ka hissa zameen ke peeche chhupa
          y = canvasHeight - this._groundHeight() + layer.anchorBottom - scaledHeight;
        }

        if (layer.type === 'sky') {
          ctx.drawImage(layer.image, 0, 0, canvasWidth, canvasHeight);
        } else if (layer.type === 'celestial') {
          const x = canvasWidth * 0.82 - scaledWidth / 2;
          ctx.drawImage(layer.image, x, y, scaledWidth, scaledHeight);
        } else if (layer.repeat) {
          const count = Math.min(Math.ceil(canvasWidth / scaledWidth) + 2, 100);
          // pehla tile poore pixel par, baaki uske baad ek-ek poori chaudai par.
          // Isse tiles ke beech ka jod hamesha ek jaisa rehta hai, hilta nahi.
          const startX = Math.round(layer.x % scaledWidth);

          for (let i = -1; i < count; i++) {
            const x = startX + i * scaledWidth;
            // jo tile screen ke bahar hai use draw hi nahi karte (lag kam)
            if (x > canvasWidth || x + scaledWidth < 0) continue;
            // +1 width: do tiles ke beech baarik line na dikhe
            ctx.drawImage(layer.image, x, Math.round(y), scaledWidth + 1, scaledHeight);
          }
        } else {
          const x = canvasWidth / 2 - scaledWidth / 2 + layer.x;
          ctx.drawImage(layer.image, x, y, scaledWidth, scaledHeight);
        }

        ctx.restore();
      }
    }
  }

  getGroundY(canvasHeight) {
    for (const layer of this.layers) {
      if (layer.type === 'ground') {
        const { h: scaledHeight } = this._getLayerSize(layer);
        // Fall back to a sane ground height if the image isn't loaded yet
        return canvasHeight - (scaledHeight || 60) + 10;
      }
    }
    return canvasHeight - 70;
  }
}

export function createEnvironment(worldId) {
  return new Environment(worldId);
}