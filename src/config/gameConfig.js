export const GAME_CONFIG = {
  canvas: {
    baseWidth: 400,
    baseHeight: 700,
  },

  physics: {
    gravity: 1025,        // pehle 1230
    flapStrength: -360,
    maxFallSpeed: 340,    // pehle 410
    horizontalSpeed: 180,
  },

  physicsLimits: {
    gravity: { min: 1000, max: 1200 },
    flap: { min: 350, max: 380 },
  },

  bird: {
    width: 44,
    height: 35,
    collisionWidth: 34,
    collisionHeight: 26,
    animationFrameTime: 150,
    startX: 80,
    startY: 350,
    respawnInvincibilityTime: 1000,
    collisionKnockback: 10,
    collisionStarsCount: 4,
    collisionStarDuration: 800,
  },

  pipe: {
    width: 50,
    gapHeight: 200,
    minGapY: 120,         // gap bada hone par upar-neeche ki variety pehle jaisi rahe
    maxGapY: 520,
    spawnInterval: 1550,
    speed: 175,
    initialDelay: 750,
    difficultyIncreaseInterval: 30000,
    speedIncreasePerInterval: 10,
    gapDecreasePerInterval: 2,
    minGapHeight: 160,
    maxSpeed: 280,
  },

  coin: {
    size: 32,
    collisionSize: 26,
    spawnChance: 0.45,
    minY: 100,
    maxY: 580,
    collectionEffectDuration: 400,
    soundCooldown: 120,
  },

  worlds: {
    morning: {
      id: 'morning',
      name: 'Morning Sky',
      unlocked: true,
      price: 0,
      skyColors: ['#87CEEB', '#E0F6FF', '#B0E0E6'],
      sunColor: '#FFD700',
      cloudColor: '#FFFFFF',
      mountainColors: ['#4A7C59', '#3D6B4A'],
      treeColors: ['#2D5A27', '#3A7D32'],
      groundColor: '#8FBC8F',
      pipeColors: {
        top: '#2E8B57',
        bottom: '#228B22',
        highlight: '#3CB371',
        shadow: '#1B5E20',
      },
    },
    midnight: {
      id: 'midnight',
      name: 'Midnight Realm',
      unlocked: false,
      price: 500,
      skyColors: ['#0D1B2A', '#1B2A4A', '#2D3A5E'],
      moonColor: '#F5F5DC',
      starColor: '#FFFFFF',
      cloudColor: '#2C3E50',
      mountainColors: ['#1A2A3A', '#0F1A2A'],
      treeColors: ['#0D2B1A', '#1A3D2A'],
      groundColor: '#1B3A2A',
      pipeColors: {
        top: '#2C3E50',
        bottom: '#34495E',
        highlight: '#5D6D7E',
        shadow: '#1A252F',
      },
    },
    evening: {
      id: 'evening',
      name: 'Evening Glow',
      unlocked: false,
      price: 800,
      skyColors: ['#FF6B35', '#F7931E', '#FFD700', '#FF8C00'],
      sunColor: '#FF4500',
      cloudColor: '#FFB347',
      mountainColors: ['#4A2C2A', '#3D1F1D'],
      treeColors: ['#2D1B1B', '#3D2A2A'],
      groundColor: '#8B4513',
      pipeColors: {
        top: '#CD5C5C',
        bottom: '#B22222',
        highlight: '#FF6347',
        shadow: '#8B0000',
      },
    },
  },

  birds: {
    classic: {
      id: 'classic',
      name: 'Classic',
      unlocked: true,
      price: 0,
      lives: 1,
      color: '#FFD700',
      accentColor: '#FFA500',
    },
    premium: {
      id: 'premium',
      name: 'Premium',
      unlocked: false,
      price: 300,
      lives: 2,
      color: '#40E0D0',
      accentColor: '#8A2BE2',
    },
    legendary: {
      id: 'legendary',
      name: 'Legendary',
      unlocked: false,
      price: 800,
      lives: 3,
      color: '#FFD700',
      accentColor: '#FF4500',
    },
  },

  audio: {
    masterVolume: 0.7,
    musicVolume: 0.35,
    sfxVolume: 0.6,
    musicFadeTime: 500,
  },

  gameplay: {
    initialLives: 1,
    maxScore: 999999,
    scorePerPipe: 1,
    coinValue: 2,
  },

  testing: {
    enabled: true,
    initialCoins: 100000,
  },

  ui: {
    buttonPressScale: 0.95,
    transitionDuration: 200,
    toastDuration: 2000,
  },

  storage: {
    keys: {
      bestScore: 'skyfury_best_score',
      totalCoins: 'skyfury_total_coins',
      unlockedBirds: 'skyfury_unlocked_birds',
      unlockedWorlds: 'skyfury_unlocked_worlds',
      selectedBird: 'skyfury_selected_bird',
      selectedWorld: 'skyfury_selected_world',
      soundEnabled: 'skyfury_sound_enabled',
      musicEnabled: 'skyfury_music_enabled',
      masterVolume: 'skyfury_master_volume',
      musicVolume: 'skyfury_music_volume',
      sfxVolume: 'skyfury_sfx_volume',
    },
    defaultUnlockedBirds: ['classic'],
    defaultUnlockedWorlds: ['morning'],
    defaultSelectedBird: 'classic',
    defaultSelectedWorld: 'morning',
    defaultSoundEnabled: true,
    defaultMusicEnabled: true,
    defaultMasterVolume: 0.7,
    defaultMusicVolume: 0.35,
    defaultSfxVolume: 0.6,
  },

  pwa: {
    name: 'SKYFURY',
    shortName: 'SKYFURY',
    description: 'FLY HIGH. SURVIVE LONGER.',
    themeColor: '#1A1A2E',
    backgroundColor: '#0D0D1A',
    display: 'standalone',
    orientation: 'portrait',
    scope: '/',
    startUrl: '/',
  },

  assetManifest: {
    birds: {
      classic: {
        frames: 5,
        sequence: [1, 3, 4, 3],
        prefix: 'bird_classic_',
        extension: 'png',
        path: '/assets/images/birds/classic/',
      },
      premium: {
        frames: 5,
        sequence: [1, 2, 3, 4, 5],
        prefix: 'bird_premium_',
        extension: 'png',
        path: '/assets/images/birds/premium/',
      },
      legendary: {
        frames: 5,
        sequence: [1, 2, 3, 4, 5],
        prefix: 'bird_legendary_',
        extension: 'png',
        path: '/assets/images/birds/legendary/',
      },
    },
    worlds: {
      morning: {
        background: 'sky_morning',
        layers: ['sky_morning', 'mountains_far.webp', 'ground.webp'],
        extension: 'png',
        path: '/assets/images/worlds/morning/',
      },
      midnight: {
        background: 'sky_midnight',
        layers: ['sky_midnight', 'mountains_far.webp', 'ground.webp'],
        extension: 'png',
        path: '/assets/images/worlds/midnight/',
      },
      evening: {
        background: 'sky_evening',
        layers: ['sky_evening', 'mountains_far.webp', 'ground.webp'],
        extension: 'png',
        path: '/assets/images/worlds/evening/',
      },
    },
    pipes: {
      morning: {
        top: 'pipe_morning_top',
        bottom: 'pipe_morning_bottom',
        capTop: 'pipe_morning_cap_top',
        capBottom: 'pipe_morning_cap_bottom',
        extension: 'png',
        path: '/assets/images/pipes/morning/',
      },
      midnight: {
        top: 'pipe_midnight_top',
        bottom: 'pipe_midnight_bottom',
        capTop: 'pipe_midnight_cap_top',
        capBottom: 'pipe_midnight_cap_bottom',
        extension: 'png',
        path: '/assets/images/pipes/midnight/',
      },
      evening: {
        top: 'pipe_evening_top',
        bottom: 'pipe_evening_bottom',
        capTop: 'pipe_evening_cap_top',
        capBottom: 'pipe_evening_cap_bottom',
        extension: 'png',
        path: '/assets/images/pipes/evening/',
      },
    },
    coins: {
      file: 'coin',
      frames: 1,
      extension: 'png',
      path: '/assets/images/coins/',
    },
    ui: {
      homeScreenBg: 'home_screen_bg',
      extension: 'png',
      path: '/assets/images/ui/',
    },
    audio: {
      background: { file: 'background', ext: 'mp3' },
      flap: { file: 'flap', ext: 'mp3' },
      coinCollect: { file: 'coin_collect', ext: 'mp3' },
      collision: { file: 'collision', ext: 'mp3' },
      gameOver: { file: 'game_over', ext: 'wav' },
      purchase: { file: 'purchase_success', ext: 'mp3' },
      path: '/assets/audio/',
    },
  },
};

export const ASSET_SPECS = {
  bird: {
    frames: 5,
    width: 48,
    height: 36,
    format: 'png',
    naming: '{prefix}{frame}.{ext}',
  },
  world: {
    sky: { width: 800, height: 600 },
    format: 'png',
  },
  pipe: {
    top: { width: 72, height: 600 },
    bottom: { width: 72, height: 600 },
    capTop: { width: 84, height: 30 },
    capBottom: { width: 84, height: 30 },
    format: 'png',
  },
  coin: {
    sprite: { width: 28, height: 28 },
    frameSize: { width: 28, height: 28 },
    frames: 1,
    format: 'png',
  },
  ui: {
    homeScreenBg: { width: 400, height: 700 },
    format: 'png',
  },
  audio: {
    background: { duration: 14, format: 'mp3', loop: true },
    sfx: { duration: 1, format: 'mp3' },
  },
};