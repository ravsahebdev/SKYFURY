import { GAME_CONFIG } from '../config/gameConfig.js';
import { assetRegistry } from '../utils/assetRegistry.js';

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

    for (const config of layerConfigs) {
      if (config.condition === false) continue;
      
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
    return { w: w * layer.scale, h: h * layer.scale };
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

  _renderLayerTypes(ctx, canvasWidth, canvasHeight, types) {
    for (const type of types) {
      const layersOfType = this.layers.filter(l => l.type === type);
      
      for (const layer of layersOfType) {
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
        let y = canvasHeight * layer.y + (layer.yOffset || 0) - scaledHeight / 2;
        if (layer.type === 'ground') {
          y = canvasHeight - scaledHeight;
        }
        
        if (layer.type === 'sky') {
          ctx.drawImage(layer.image, 0, 0, canvasWidth, canvasHeight);
        } else if (layer.type === 'celestial') {
          const x = canvasWidth * 0.82 - scaledWidth / 2;
          ctx.drawImage(layer.image, x, y, scaledWidth, scaledHeight);
        } else if (layer.repeat) {
          const count = Math.min(Math.ceil(canvasWidth / scaledWidth) + 2, 100);
          const startX = layer.x % scaledWidth;
          
          for (let i = -1; i < count; i++) {
            const x = startX + i * scaledWidth;
            ctx.drawImage(layer.image, x, y, scaledWidth, scaledHeight);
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