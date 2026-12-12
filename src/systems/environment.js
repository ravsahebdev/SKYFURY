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

function buildMoonSprites() {
  const S = 384, C = S / 2;
  const glow = makeCanvas(S);
  let g = glow.getContext('2d');
  let gr = g.createRadialGradient(C, C, 0, C, C, C);
  gr.addColorStop(0, 'rgba(168,186,255,0.85)');
  gr.addColorStop(0.3, 'rgba(143,168,255,0.38)');
  gr.addColorStop(0.65, 'rgba(143,168,255,0.1)');
  gr.addColorStop(1, 'rgba(143,168,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);

  const body = makeCanvas(S);
  g = body.getContext('2d');
  const R = 84;
  gr = g.createRadialGradient(C - 22, C - 24, 6, C, C, R);
  gr.addColorStop(0, '#FFFFF4');
  gr.addColorStop(0.55, '#F2EFD8');
  gr.addColorStop(1, '#CFCDB8');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(C, C, R, 0, Math.PI * 2);
  g.fill();
  // craters (halke gol dhabbe)
  g.save();
  g.beginPath();
  g.arc(C, C, R, 0, Math.PI * 2);
  g.clip();
  const craters = [[-30, -22, 17], [26, -34, 11], [34, 14, 21], [-12, 34, 13], [-44, 18, 9], [8, -2, 8]];
  for (const [dx, dy, r] of craters) {
    const cg = g.createRadialGradient(C + dx - r * 0.25, C + dy - r * 0.25, 1, C + dx, C + dy, r);
    cg.addColorStop(0, 'rgba(160,158,140,0.55)');
    cg.addColorStop(1, 'rgba(160,158,140,0.12)');
    g.fillStyle = cg;
    g.beginPath();
    g.arc(C + dx, C + dy, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  return { glow, body, S };
}

const _celestialCache = {};

export class Environment {
  constructor(worldId) {
    this.worldId = worldId;
    this.layers = [];
    this.worldConfig = GAME_CONFIG.worlds[worldId] || GAME_CONFIG.worlds.morning;
    this.time = 0;
    this._initLayers();
  }

  _initLayers() {
    const manifest = GAME_CONFIG.assetManifest.worlds[this.worldId];
    if (!manifest) return;

    const isMorning = this.worldId === 'morning';
    const isEvening = this.worldId === 'evening';
    const isMidnight = this.worldId === 'midnight';

    const layerConfigs = [
      { key: 'sky', speed: 0, y: 0.5, scale: 1, type: 'sky', repeat: false, fixed: true },
      { key: 'sun', speed: 0, y: 0.12, scale: 1, type: 'celestial', repeat: false, fixed: true, condition: isMorning || isEvening },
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
    const cx = canvasWidth * 0.82;
    const cy = canvasHeight * 0.12 + 40;
    const isSun = layer.key === 'sun';

    if (isSun) {
      const key = `sun_${this.worldId}`;
      const sp = (_celestialCache[key] ||= buildSunSprites(SUN_LOOKS[this.worldId] || SUN_LOOKS.morning));
      const k = 0.37; // sooraj ka size: bada karna ho to badhao (core ~65px)
      const breath = 1 + 0.07 * (0.5 - 0.5 * Math.cos((t / 7) * Math.PI * 2));
      const full = sp.S * k * breath;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.drawImage(sp.glow, -full * 0.9, -full * 0.9, full * 1.8, full * 1.8);
      ctx.rotate((t / 25) * Math.PI * 2);
      ctx.drawImage(sp.rays, -full / 2, -full / 2, full, full);
      ctx.rotate(-(t / 25) * Math.PI * 2);
      ctx.drawImage(sp.core, -full / 2, -full / 2, full, full);
      ctx.restore();
    } else {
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
      // do chhote tare (1.6s me jhilmil)
      const stars = [[-38, -32, 0.2], [36, -24, 0.8]];
      ctx.save();
      ctx.fillStyle = '#fff';
      for (const [dx, dy, delay] of stars) {
        const p = (((t + delay) % 3.2) / 1.6);
        const w = p <= 1 ? p : 2 - p; // alternate
        ctx.globalAlpha = 0.4 + 0.6 * w;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 1.6 * (0.7 + 0.3 * w), 0, Math.PI * 2);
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