import { GAME_CONFIG, ASSET_SPECS } from '../config/gameConfig.js';

class AssetRegistry {
  constructor() {
    this.images = new Map();
    this.audio = new Map();
    this.loadPromises = new Map();
    this.loadingProgress = 0;
    this.totalAssets = 0;
    this.loadedAssets = 0;
    this.onProgressCallback = null;
  }

  setProgressCallback(callback) {
    this.onProgressCallback = callback;
  }

  _updateProgress() {
    this.loadingProgress = this.totalAssets > 0
      ? this.loadedAssets / this.totalAssets
      : 1;
    if (this.onProgressCallback) {
      this.onProgressCallback(this.loadingProgress);
    }
  }

  _createPlaceholderImage(width, height, color = '#666', label = '') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);

    if (label) {
      ctx.fillStyle = '#FFF';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, width / 2, height / 2);
    }

    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
  }

  _createBirdPlaceholder(frame, birdType) {
    const colors = {
      classic: ['#FFD700', '#FFA500', '#FF8C00'],
      premium: ['#40E0D0', '#48D1CC', '#00CED1'],
      legendary: ['#FFD700', '#FFA500', '#FF4500'],
    };
    const color = colors[birdType]?.[0] || '#FFD700';
    const accentColor = colors[birdType]?.[1] || '#FFA500';

    const canvas = document.createElement('canvas');
    canvas.width = ASSET_SPECS.bird.width;
    canvas.height = ASSET_SPECS.bird.height;
    const ctx = canvas.getContext('2d');

    const wingOffset = Math.sin(frame * 0.8) * 4;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(24, 18, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.ellipse(24 + wingOffset, 22, 12, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(32, 14, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(33, 14, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FF6B35';
    ctx.beginPath();
    ctx.moveTo(40, 18);
    ctx.lineTo(48, 16);
    ctx.lineTo(40, 20);
    ctx.fill();

    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
  }

  _createWorldPlaceholder(layer, worldType) {
    const worldColors = {
      morning: {
        sky: ['#87CEEB', '#E0F6FF'],
        sun: '#FFD700',
        clouds: '#FFFFFF',
        mountains: ['#4A7C59', '#3D6B4A'],
        trees: ['#2D5A27', '#3A7D32'],
        ground: '#8FBC8F',
      },
      midnight: {
        sky: ['#0D1B2A', '#1B2A4A'],
        moon: '#F5F5DC',
        stars: '#FFFFFF',
        clouds: '#2C3E50',
        mountains: ['#1A2A3A', '#0F1A2A'],
        trees: ['#0D2B1A', '#1A3D2A'],
        ground: '#1B3A2A',
      },
      evening: {
        sky: ['#FF6B35', '#F7931E'],
        sun: '#FF4500',
        clouds: '#FFB347',
        mountains: ['#4A2C2A', '#3D1F1D'],
        trees: ['#2D1B1B', '#3D2A2A'],
        ground: '#8B4513',
      },
    };

    const colors = worldColors[worldType] || worldColors.morning;
    const specs = ASSET_SPECS.world;

    let width, height, fillColor, label;

    switch (layer) {
      case 'sky':
        width = specs.sky.width;
        height = specs.sky.height;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, colors.sky[0]);
        grad.addColorStop(1, colors.sky[1]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
      case 'sun':
        width = specs.sun?.width || 120;
        height = specs.sun?.height || 120;
        fillColor = colors.sun;
        label = '☀';
        break;
      case 'moon':
        width = specs.moon?.width || 100;
        height = specs.moon?.height || 100;
        fillColor = colors.moon;
        label = '☽';
        break;
      case 'stars':
        width = specs.sky.width;
        height = specs.sky.height;
        const starCanvas = document.createElement('canvas');
        starCanvas.width = width;
        starCanvas.height = height;
        const starCtx = starCanvas.getContext('2d');
        starCtx.fillStyle = colors.sky[0];
        starCtx.fillRect(0, 0, width, height);
        starCtx.fillStyle = colors.stars;
        for (let i = 0; i < 100; i++) {
          const x = Math.random() * width;
          const y = Math.random() * height * 0.7;
          const size = Math.random() * 2 + 0.5;
          starCtx.beginPath();
          starCtx.arc(x, y, size, 0, Math.PI * 2);
          starCtx.fill();
        }
        const starImg = new Image();
        starImg.src = starCanvas.toDataURL();
        return starImg;
      case 'clouds':
        width = specs.clouds?.width || 800;
        height = specs.clouds?.height || 300;
        fillColor = 'transparent';
        const cloudCanvas = document.createElement('canvas');
        cloudCanvas.width = width;
        cloudCanvas.height = height;
        const cloudCtx = cloudCanvas.getContext('2d');
        cloudCtx.fillStyle = colors.clouds + '80';
        for (let i = 0; i < 5; i++) {
          const x = (i * 160) + 50;
          const y = 50 + Math.sin(i) * 30;
          cloudCtx.beginPath();
          cloudCtx.ellipse(x, y, 80, 40, 0, 0, Math.PI * 2);
          cloudCtx.fill();
        }
        const cloudImg = new Image();
        cloudImg.src = cloudCanvas.toDataURL();
        return cloudImg;
      case 'mountains_far':
      case 'mountains_near':
        width = specs.mountains?.width || 800;
        height = specs.mountains?.height || 400;
        const mountainCanvas = document.createElement('canvas');
        mountainCanvas.width = width;
        mountainCanvas.height = height;
        const mountainCtx = mountainCanvas.getContext('2d');
        const mountainColor = layer === 'mountains_far' ? colors.mountains[0] : colors.mountains[1];
        mountainCtx.fillStyle = mountainColor;
        mountainCtx.beginPath();
        mountainCtx.moveTo(0, height);
        for (let x = 0; x <= width; x += 50) {
          const y = height - (Math.sin(x * 0.02) * 80 + 100 + (layer === 'mountains_near' ? 50 : 0));
          mountainCtx.lineTo(x, y);
        }
        mountainCtx.lineTo(width, height);
        mountainCtx.closePath();
        mountainCtx.fill();
        const mountainImg = new Image();
        mountainImg.src = mountainCanvas.toDataURL();
        return mountainImg;
      case 'trees_far':
      case 'trees_near':
        width = specs.trees?.width || 800;
        height = specs.trees?.height || 300;
        const treeCanvas = document.createElement('canvas');
        treeCanvas.width = width;
        treeCanvas.height = height;
        const treeCtx = treeCanvas.getContext('2d');
        const treeColor = layer === 'trees_far' ? colors.trees[0] : colors.trees[1];
        treeCtx.fillStyle = treeColor;
        for (let x = 30; x < width; x += 80) {
          treeCtx.beginPath();
          treeCtx.moveTo(x, height);
          treeCtx.lineTo(x - 20, height - 60);
          treeCtx.lineTo(x + 20, height - 60);
          treeCtx.closePath();
          treeCtx.fill();
          treeCtx.fillRect(x - 4, height - 60, 8, 60);
        }
        const treeImg = new Image();
        treeImg.src = treeCanvas.toDataURL();
        return treeImg;
      case 'ground':
        width = specs.ground?.width || 800;
        height = specs.ground?.height || 150;
        fillColor = colors.ground;
        label = 'GROUND';
        break;
      default:
        width = 100;
        height = 100;
        fillColor = '#666';
        label = layer;
    }

    return this._createPlaceholderImage(width, height, fillColor, label);
  }

  _createPipePlaceholder(type, worldType) {
    const pipeColors = GAME_CONFIG.worlds[worldType]?.pipeColors || GAME_CONFIG.worlds.morning.pipeColors;
    const specs = ASSET_SPECS.pipe;
    const isTop = type.includes('top');

    let width, height, mainColor, _capColor;
    if (type.includes('cap')) {
      width = specs.capTop.width;
      height = specs.capTop.height;
      mainColor = pipeColors.highlight;
      _capColor = pipeColors.shadow;
    } else {
      width = specs.top.width;
      height = specs.top.height;
      mainColor = isTop ? pipeColors.top : pipeColors.bottom;
      _capColor = pipeColors.highlight;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, pipeColors.shadow);
    grad.addColorStop(0.3, mainColor);
    grad.addColorStop(0.7, mainColor);
    grad.addColorStop(1, pipeColors.highlight);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = pipeColors.highlight + '80';
    ctx.fillRect(0, 0, width, 4);
    ctx.fillRect(0, height - 4, width, 4);

    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
  }

  _createCoinPlaceholder() {
    const canvas = document.createElement('canvas');
    canvas.width = ASSET_SPECS.coin.frameSize.width;
    canvas.height = ASSET_SPECS.coin.frameSize.height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(14, 14, 2, 14, 14, 14);
    grad.addColorStop(0, '#FFD700');
    grad.addColorStop(0.5, '#FFA500');
    grad.addColorStop(1, '#B8860B');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(14, 14, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF8DC';
    ctx.beginPath();
    ctx.arc(11, 11, 3, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
  }

  _createUIPlaceholder(type) {
    const specs = ASSET_SPECS.ui;
    let width, height, color, label;

    switch (type) {
      case 'homeScreenBg':
        width = specs.homeScreenBg.width;
        height = specs.homeScreenBg.height;
        color = '#1A1A2E';
        label = 'HOME BG';
        break;
      default:
        width = 100;
        height = 100;
        color = '#666';
        label = type;
    }

    return this._createPlaceholderImage(width, height, color, label);
  }

  _createAudioPlaceholder(_name) {
    const audio = new Audio();
    audio.volume = 0;
    return audio;
  }

  async loadImage(key, src, placeholderFn) {
    if (this.images.has(key)) {
      return this.images.get(key);
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        this.loadedAssets++;
        this._updateProgress();
        resolve(img);
      };
      img.onerror = () => {
        const placeholder = placeholderFn();
        this.images.set(key, placeholder);
        this.loadedAssets++;
        this._updateProgress();
        resolve(placeholder);
      };
      img.src = src;
    });
  }

  async loadAudio(key, src) {
    if (this.audio.has(key)) {
      return this.audio.get(key);
    }

    return new Promise((resolve) => {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.oncanplaythrough = () => {
        this.audio.set(key, audio);
        this.loadedAssets++;
        this._updateProgress();
        resolve(audio);
      };
      audio.onerror = () => {
        const placeholder = this._createAudioPlaceholder(key);
        this.audio.set(key, placeholder);
        this.loadedAssets++;
        this._updateProgress();
        resolve(placeholder);
      };
      audio.src = src;
      audio.load();
    });
  }

  async preloadAll() {
    this.totalAssets = 0;
    this.loadedAssets = 0;
    this._updateProgress();

    const manifest = GAME_CONFIG.assetManifest;
    const promises = [];

    for (const [birdId, birdConfig] of Object.entries(manifest.birds)) {
      for (const i of [...new Set(birdConfig.sequence)]) {
        const key = `bird_${birdId}_${i}`;
        const src = `${birdConfig.path}${birdConfig.prefix}${i}.${birdConfig.extension}`;
        this.totalAssets++;
        promises.push(this.loadImage(key, src, () => this._createBirdPlaceholder(i, birdId)));
      }
    }

    for (const [worldId, worldConfig] of Object.entries(manifest.worlds)) {
      this.totalAssets++;
      promises.push(this.loadImage(`world_${worldId}_bg`, `${worldConfig.path}${worldConfig.background}.${worldConfig.extension}`,
        () => this._createWorldPlaceholder('sky', worldId)));

      for (const layer of worldConfig.layers) {
        const dot = layer.lastIndexOf('.');
        const hasExt = dot > 0 && dot < layer.length - 1;
        const layerKey = hasExt ? layer.slice(0, dot) : layer.replace(/\.$/, '');
        const layerExt = hasExt ? layer.slice(dot + 1) : worldConfig.extension;
        const key = `world_${worldId}_${layerKey}`;
        const src = `${worldConfig.path}${layerKey}.${layerExt}`;
        this.totalAssets++;
        promises.push(this.loadImage(key, src, () => this._createWorldPlaceholder(layerKey, worldId)));
      }
    }

    for (const [worldId, pipeConfig] of Object.entries(manifest.pipes)) {
      const types = ['top', 'bottom', 'capTop', 'capBottom'];
      for (const type of types) {
        const key = `pipe_${worldId}_${type}`;
        const src = `${pipeConfig.path}${pipeConfig[type]}.${pipeConfig.extension}`;
        this.totalAssets++;
        promises.push(this.loadImage(key, src, () => this._createPipePlaceholder(type, worldId)));
      }
    }

    const coinKey = 'coin';
    const coinSrc = `${manifest.coins.path}${manifest.coins.file || 'coin'}.${manifest.coins.extension}`;
    this.totalAssets++;
    promises.push(this.loadImage(coinKey, coinSrc, () => this._createCoinPlaceholder()).then(img => {
      this.images.set('coin_1', img);
      return img;
    }));

    const uiTypes = ['homeScreenBg'];
    for (const type of uiTypes) {
      const key = `ui_${type}`;
      const config = manifest.ui[type];
      const src = `${manifest.ui.path}${config}.${manifest.ui.extension}`;
      this.totalAssets++;
      promises.push(this.loadImage(key, src, () => this._createUIPlaceholder(type)));
    }

    const audioTypes = ['background', 'flap', 'coinCollect', 'collision', 'gameOver'];
    for (const type of audioTypes) {
      const config = manifest.audio[type];
      if (!config) continue;
      const key = `audio_${type}`;
      const src = `${manifest.audio.path}${config.file}.${config.ext}`;
      this.totalAssets++;
      promises.push(this.loadAudio(key, src));
    }

    await Promise.all(promises);
    return this;
  }

  getImage(key) {
    return this.images.get(key);
  }

  getAudio(key) {
    return this.audio.get(key);
  }

  hasImage(key) {
    return this.images.has(key);
  }

  hasAudio(key) {
    return this.audio.has(key);
  }

  getProgress() {
    return this.loadingProgress;
  }
}

export const assetRegistry = new AssetRegistry();