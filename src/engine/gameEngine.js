import { GAME_CONFIG } from '../config/gameConfig.js';
import { assetRegistry } from '../utils/assetRegistry.js';
import { audioManager } from '../systems/audioManager.js';
import { persistence } from '../store/persistence.js';

// Pipe ki speed aur gap ki hadein (config me physicsRamp ho to wahi chalega)
const RAMP = {
  maxPipeSpeed: 280, // pipe ki speed isse upar kabhi nahi
  minGap: 150,       // gap isse kam kabhi nahi
  ...(GAME_CONFIG.physicsRamp || {}),
};

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.running = false;
    this.paused = false;
    this.countdownEnd = 0;   // Resume ke baad 3-2-1 kab khatam hoga (performance.now time)
    this.countdownValue = 0;
    this.lastTime = 0;
    this.accumulator = 0;
    this.fixedTimeStep = 1000 / 60;
    this.maxSubSteps = 5;

    this.width = 0;
    this.height = 0;
    this.scale = 1;
    this.dpr = window.devicePixelRatio || 1;

    this.gameState = 'loading';
    this.score = 0;
    this.bestScore = 0;
    this.coinsCollected = 0;
    this.runCoins = 0;
    this._unsavedCoins = 0;
    this._unsavedPipes = 0;
    this._unsavedMissionCoins = 0;
    this._unsavedMysteryBoxes = 0;
    this._runCounted = false;

    this.bird = null;
    this.pipes = [];
    this.coins = [];
    this.mysteryBoxes = [];
    this.hearts = [];
    this.floatingTexts = [];
    this.mysteryBoxSize = 28;
    this.heartSize = 28;
    this.nextMysteryBoxScore = 45;
    this.nextHeartScore = null;
    this.particles = [];
    this.environment = null;

    this.selectedBird = 'classic';
    this.selectedWorld = 'morning';
    this.birdLives = 1;
    this.currentLives = 1;
    this.invincible = false;
    this.invincibilityTimer = 0;
    this.collisionEffect = null;

    this.pipeSpawnTimer = 0;
    this.gravity = GAME_CONFIG.physics.gravity;
    this.flapStrength = GAME_CONFIG.physics.flapStrength;
    this.maxFallSpeed = GAME_CONFIG.physics.maxFallSpeed;
    this.speedFactor = 1;
    this.pipeSpeed = GAME_CONFIG.pipe.speed;
    this.pipeGapHeight = GAME_CONFIG.pipe.gapHeight;
    this.difficultyTimer = 0;

    this.inputHandlers = {};
    this.resizeHandler = null;
    this.visibilityHandler = null;

    this.callbacks = {
      onGameOver: null,
      onScoreChange: null,
      onCoinCollect: null,
      onLifeChange: null,
      onStateChange: null,
      onCountdown: null,
    };
  }

  init() {
    this._setupCanvas();
    this._setupEventListeners();
    this._resize();
    // Sprites yahan pre-build karo taaki gameplay ke beech mystery box / heart spawn par stutter na ho
    this._mysteryBoxSprite = this._buildMysteryBoxSprite();
    this._heartSprite = this._buildHeartSprite();
    this.gameState = 'ready';
    this._notifyStateChange('ready');
  }

  _setupCanvas() {
    this.ctx.imageSmoothingEnabled = false;
  }

  _setupEventListeners() {
    this.resizeHandler = () => this._resize();
    this.visibilityHandler = () => this._handleVisibilityChange();
    this.touchHandler = (e) => this._handleInput(e);
    this.clickHandler = (e) => this._handleInput(e);
    this.keydownHandler = (e) => this._handleKeydown(e);

    window.addEventListener('resize', this.resizeHandler);
    document.addEventListener('visibilitychange', this.visibilityHandler);

    this.canvas.addEventListener('touchstart', this.touchHandler, { passive: false });
    this.canvas.addEventListener('mousedown', this.clickHandler);
    window.addEventListener('keydown', this.keydownHandler);
  }

  _handleVisibilityChange() {
    if (document.hidden) {
      if (this.gameState === 'playing') {
        this.pause();
      } else if (this.gameState === 'countdown') {
        // countdown ke beech app band hua to wapas pause menu par
        this.gameState = 'paused';
        this._notifyStateChange('paused');
      }
    } else {
      // Wapas aane par: dt jump na ho aur AudioContext jag jaye. Pause menu se Resume hoga.
      this.lastTime = performance.now();
      audioManager.resume();
    }
  }

  _resize() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;

    const baseWidth = GAME_CONFIG.canvas.baseWidth;
    const baseHeight = GAME_CONFIG.canvas.baseHeight;

    this.scale = Math.min(this.width / baseWidth, this.height / baseHeight);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _handleInput(e) {
    if (e.type === 'touchstart') {
      e.preventDefault();
    }

    // Blur any active DOM elements so key events go directly to canvas
    if (document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }

    if (this.gameState === 'playing') {
      this._flap();
    } else if (this.gameState === 'ready') {
      this.start();
      this._flap();
    }
  }

  _handleKeydown(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();

      if (document.activeElement && document.activeElement !== document.body) {
        document.activeElement.blur();
      }

      if (this.gameState === 'playing') {
        this._flap();
      } else if (this.gameState === 'ready') {
        this.start();
        this._flap();
      }
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault();
      if (this.gameState === 'playing') {
        this.pause();
      } else if (this.gameState === 'paused') {
        this.resumeWithCountdown();
      }
    }
  }

  _flap() {
    if (this.bird && this.gameState === 'playing' && !this.bird.animPaused) {
      this.bird.flap();
      audioManager.playFlap();
    }
  }

  setSelectedBird(birdId) {
    this.selectedBird = birdId;
    const birdConfig = GAME_CONFIG.birds[birdId];
    if (birdConfig) {
      this.birdLives = birdConfig.lives;
    }
  }

  setSelectedWorld(worldId) {
    this.selectedWorld = worldId;
  }

  setBestScore(score) {
    this.bestScore = score;
  }

  start() {
    this._resetGame();
    this.gameState = 'playing';
    this._notifyStateChange('playing');

    if (!this.running) {
      this.running = true;
      this.lastTime = performance.now();
      requestAnimationFrame((time) => this._gameLoop(time));
    }
  }

  // Settings me user ne gravity / jump badla ho to yahan lagta hai (har game shuru hone par)
  _applyPhysicsPrefs() {
    const P = GAME_CONFIG.physics;
    const L = GAME_CONFIG.physicsLimits ?? {
      gravity: { min: 1000, max: 1200 },
      flap: { min: 350, max: 380 },
    };
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || lo));

    this.gravity = clamp(persistence.get('skyfury_gravity', P.gravity), L.gravity.min, L.gravity.max);
    const flap = clamp(persistence.get('skyfury_flap', -P.flapStrength), L.flap.min, L.flap.max);
    this.flapStrength = -flap;

    // gravity default se jitni zyada, game utna tez: girne ki limit, pipes aur background sab usi hisaab se
    this.speedFactor = this.gravity / P.gravity;
    this.maxFallSpeed = P.maxFallSpeed * this.speedFactor;

    // pipe ki speed ki shuruaat aur ant
    this.startPipeSpeed = Math.min(GAME_CONFIG.pipe.speed * this.speedFactor, RAMP.maxPipeSpeed);
    // end kabhi start se kam na ho (nahi to speed badhne ki jagah gir jayegi)
    this.endPipeSpeed = Math.max(
      this.startPipeSpeed,
      Math.min(GAME_CONFIG.pipe.maxSpeed * this.speedFactor, RAMP.maxPipeSpeed)
    );
  }

  _resetGame() {
    this._flushCoins();
    this._flushMissionProgress(false);
    this._runCounted = false;
    this._applyPhysicsPrefs();
    this.score = 0;
    this.environment?.setScore?.(0);
    this.runCoins = 0;
    this.currentLives = this.birdLives;
    this.invincible = false;
    this.invincibilityTimer = 0;
    this.collisionEffect = null;
    this.isColliding = false;
    this.pipes = [];
    this.coins = [];
    this.mysteryBoxes = [];
    this.hearts = [];
    this.floatingTexts = [];
    this.nextMysteryBoxScore = 45;
    this.nextHeartScore = null;
    this.particles = [];
    this.pipeSpawnTimer = GAME_CONFIG.pipe.initialDelay / this.speedFactor;
    this.pipeSpeed = this.startPipeSpeed;
    this.pipeGapHeight = GAME_CONFIG.pipe.gapHeight;
    this.difficultyTimer = 0;

    this._createBird();
    this._notifyScoreChange(0);
    this._notifyLifeChange(this.currentLives);
    this._notifyCoinChange(0);

    audioManager.playMusic('background');
  }

  _createBird() {
    const birdConfig = GAME_CONFIG.bird;
    this.bird = {
      x: birdConfig.startX,
      y: birdConfig.startY,
      velocity: -200, // gentle initial lift
      rotation: -0.15,
      frame: 1,
      frameIndex: 0,
      frameTimer: 0,
      width: birdConfig.width,
      height: birdConfig.height,
      collisionWidth: birdConfig.collisionWidth,
      collisionHeight: birdConfig.collisionHeight,
      alive: true,
      flap: () => {
        this.bird.velocity = this.flapStrength;
        this.bird.rotation = -0.5;
      },
      update: (dt) => {
        if (!this.bird.alive) return;

        this.bird.velocity += this.gravity * dt;
        this.bird.velocity = Math.min(this.bird.velocity, this.maxFallSpeed);
        this.bird.y += this.bird.velocity * dt;

        const targetRotation = Math.min(Math.max(this.bird.velocity * 0.0015, -0.5), 1.5);
        this.bird.rotation += (targetRotation - this.bird.rotation) * 0.1;

        if (!this.bird.animPaused) {
          this.bird.frameTimer += dt * 1000;
          if (this.bird.frameTimer >= GAME_CONFIG.bird.animationFrameTime) {
            this.bird.frameTimer = 0;
            const seq = GAME_CONFIG.assetManifest.birds[this.selectedBird].sequence;
            this.bird.frameIndex = (this.bird.frameIndex + 1) % seq.length;
            this.bird.frame = seq[this.bird.frameIndex];
          }
        } else {
          this.bird.frame = this.bird.animPausedFrame || this.bird.frame;
        }
      },
      getCollisionRect: () => ({
        x: this.bird.x - this.bird.collisionWidth / 2,
        y: this.bird.y - this.bird.collisionHeight / 2,
        width: this.bird.collisionWidth,
        height: this.bird.collisionHeight,
      }),
      render: (ctx) => this._renderBird(ctx),
    };
  }

  _renderBird(ctx) {
    if (!this.bird) return;

    ctx.save();
    ctx.translate(this.bird.x, this.bird.y);
    ctx.rotate(this.bird.rotation);

    if (this.invincible && Math.floor(performance.now() / 100) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    const frameKey = `bird_${this.selectedBird}_${this.bird.frame}`;
    const img = assetRegistry.getImage(frameKey);

    if (img) {
      ctx.drawImage(
        img,
        -this.bird.width / 2,
        -this.bird.height / 2,
        this.bird.width,
        this.bird.height
      );
    } else {
      ctx.fillStyle = GAME_CONFIG.birds[this.selectedBird]?.color || '#FFD700';
      ctx.beginPath();
      ctx.ellipse(0, 0, this.bird.width / 2, this.bird.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.collisionEffect && this.collisionEffect.active) {
      this._renderCollisionStars(ctx);
    }

    ctx.restore();
  }

  _renderCollisionStars(ctx) {
    if (!this.collisionEffect || !this.collisionEffect.active) return;
    const { stars, timer, duration } = this.collisionEffect;
    const progress = 1 - timer / duration;
    const elapsed = duration - timer;

    ctx.save();
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];
      const orbitAngle = star.angle + (elapsed * 0.008);
      const orbitRadiusX = 22;
      const orbitRadiusY = 8;
      const starX = Math.cos(orbitAngle) * orbitRadiusX;
      const starY = -this.bird.height / 2 - 12 + Math.sin(orbitAngle) * orbitRadiusY;

      ctx.save();
      ctx.translate(starX, starY);
      ctx.rotate(progress * Math.PI * 4);
      ctx.globalAlpha = Math.max(0, Math.min(1, timer / (duration * 0.2)));

      ctx.fillStyle = '#FFD700';
      ctx.shadowColor = '#FFA500';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
        const r1 = 6;
        const r2 = 3;
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        const aMid = a + Math.PI / 5;
        ctx.lineTo(Math.cos(aMid) * r2, Math.sin(aMid) * r2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _flushCoins() {
    if (this._unsavedCoins > 0) {
      persistence.addCoins(this._unsavedCoins);
      this._unsavedCoins = 0;
    }
  }

  _flushMissionProgress(isGameOver = false) {
    const pipes = this._unsavedPipes;
    const coins = this._unsavedMissionCoins;
    const mysteryBoxes = this._unsavedMysteryBoxes;
    const runScore = this.score;
    const gamesPlayed = isGameOver && !this._runCounted ? 1 : 0;

    this._unsavedPipes = 0;
    this._unsavedMissionCoins = 0;
    this._unsavedMysteryBoxes = 0;
    if (gamesPlayed > 0) this._runCounted = true;

    if (pipes > 0 || coins > 0 || mysteryBoxes > 0 || runScore > 0 || gamesPlayed > 0) {
      persistence.recordGameplayProgress({
        pipes,
        coins,
        runScore,
        gamesPlayed,
        mysteryBoxes,
      });
    }
  }

  pause() {
    if (this.gameState !== 'playing') return;
    this.gameState = 'paused';
    this.paused = true;
    this._flushCoins();
    this._flushMissionProgress(false);
    this._notifyStateChange('paused');
    audioManager.pauseMusic();
  }

  // Pause menu ka Resume: 3-2-1 tak game ruka rahega (render chalta hai, update nahi), phir resume()
  resumeWithCountdown() {
    if (this.gameState !== 'paused') return;
    this.gameState = 'countdown';
    this.countdownEnd = performance.now() + 1500;
    this.countdownValue = 3;
    audioManager.resume(); // button tap ke andar hi AudioContext jagao
    this._notifyStateChange('countdown');
    this._notifyCountdown(3);
  }

  _tickCountdown() {
    const left = this.countdownEnd - performance.now();
    if (left <= 0) {
      this.resume();
      return;
    }
    const n = Math.ceil(left / 500);
    if (n !== this.countdownValue) {
      this.countdownValue = n;
      this._notifyCountdown(n);
    }
  }

  resume() {
    if (this.gameState !== 'paused' && this.gameState !== 'countdown') return;
    this.gameState = 'playing';
    this.paused = false;
    this._notifyStateChange('playing');
    this.lastTime = performance.now();
    audioManager.resume(); // suspended AudioContext ko jagao
    audioManager.resumeMusic();
  }

  gameOver() {
    if (this.gameState === 'gameover') return;

    this.gameState = 'gameover';
    this.running = false;
    this.bird.alive = false;
    this._flushCoins(); // onGameOver se pehle save taaki totalCoins bilkul sahi ho
    this._flushMissionProgress(true);
    audioManager.stopMusic();
    audioManager.playGameOver();
    this._notifyStateChange('gameover');
    this._notifyGameOver(this.score, this.bestScore, this.runCoins);
  }

  restart() {
    this.gameState = 'ready';
    this._notifyStateChange('ready');
    this.start();
  }

  _gameLoop(currentTime) {
    if (!this.running) return;

    const rawDt = (currentTime - this.lastTime) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), 0.05); // negative dt se pipe ulta (right) nahi jhulega
    this.lastTime = currentTime;

    if (this.gameState === 'countdown') this._tickCountdown();
    this._update(dt);
    this._render();

    if (this.running) {
      requestAnimationFrame((time) => this._gameLoop(time));
    }
  }

  _update(dt) {
    if (this.gameState !== 'playing') return;

    this.bird.update(dt);

    this._updateInvincibility(dt);
    this._updateCollisionEffect(dt);

    this._updatePipes(dt);
    this._updateCoins(dt);
    this._updateMysteryBoxes(dt);
    this._updateHearts(dt);
    this._updateParticles(dt);
    this._updateFloatingTexts(dt);
    this._updateEnvironment(dt);
    // Speed aur pipe gap ab poori game me constant rehte hain (difficulty ramp band)
    this._checkCollisions();
    this._checkBoundaries();
  }

  _updateInvincibility(dt) {
    if (this.invincible) {
      this.invincibilityTimer -= dt * 1000;
      if (this.invincibilityTimer <= 0) {
        this.invincible = false;
        this.invincibilityTimer = 0;
      }
    }
  }

  _updateCollisionEffect(dt) {
    if (this.collisionEffect && this.collisionEffect.active) {
      this.collisionEffect.timer -= dt * 1000;
      if (this.collisionEffect.timer <= 0) {
        this.collisionEffect.active = false;
        this.collisionEffect = null;

        if (!this.isColliding) return; // Non-fatal hit ke stars khatam -> respawn/reset nahi karna

        if (this.currentLives > 0) {
          this._respawnBird();
          this.invincible = true;
          this.invincibilityTimer = GAME_CONFIG.bird.respawnInvincibilityTime;
          this.isColliding = false;
        } else {
          this.isColliding = false;
          this.gameOver();
        }
      }
    }
  }

  _updatePipes(dt) {
    if (this.isColliding) return;
    this.pipeSpawnTimer -= dt * 1000;

    if (this.pipeSpawnTimer <= 0) {
      this._spawnPipe();
      this.pipeSpawnTimer = GAME_CONFIG.pipe.spawnInterval / this.speedFactor;
    }

    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const pipe = this.pipes[i];
      pipe.x -= this.pipeSpeed * dt;

      if (!pipe.scored && pipe.x + GAME_CONFIG.pipe.width / 2 < this.bird.x) {
        pipe.scored = true;
        this._addScore(1);
      }

      if (pipe.x + GAME_CONFIG.pipe.width < -50) {
        this.pipes.splice(i, 1);
      }
    }
  }

  _spawnPipe() {
    const minY = GAME_CONFIG.pipe.minGapY + this.pipeGapHeight / 2;
    const maxY = GAME_CONFIG.pipe.maxGapY - this.pipeGapHeight / 2;
    const gapCenter = minY + Math.random() * (maxY - minY);
    const pipeX = this.width / this.scale + GAME_CONFIG.pipe.width;

    // Sirf 2+ lives wale birds ke liye: 1 life khone ke 50 pipes baad heart aata hai
    const spawnHeart =
      this.birdLives > 1 &&
      this.currentLives < this.birdLives &&
      this.nextHeartScore !== null &&
      this.score >= this.nextHeartScore &&
      this.hearts.length === 0;
    const spawnMysteryBox = !spawnHeart && this.score >= this.nextMysteryBoxScore;
    const pipe = {
      x: pipeX,
      gapCenter,
      gapHeight: this.pipeGapHeight,
      scored: false,
      hasCoin: !spawnHeart && !spawnMysteryBox && Math.random() < GAME_CONFIG.coin.spawnChance,
      coinY: 0,
    };

    if (spawnHeart) {
      // Agar miss ho jaye aur life abhi bhi kam ho, to 50 pipes baad dubara aayega
      this.nextHeartScore = this.score + 50;
      const hMinY = pipe.gapCenter - pipe.gapHeight / 2 + this.heartSize + 8;
      const hMaxY = pipe.gapCenter + pipe.gapHeight / 2 - this.heartSize;
      const heartY = hMaxY > hMinY
        ? hMinY + Math.random() * (hMaxY - hMinY)
        : pipe.gapCenter;

      this.hearts.push({
        x: pipeX,
        y: heartY,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    } else if (spawnMysteryBox) {
      // Har 45 pipes cross karne ke baad ek mystery box (is pipe me coin nahi aayega)
      this.nextMysteryBoxScore += 45;
      const boxMinY = pipe.gapCenter - pipe.gapHeight / 2 + this.mysteryBoxSize + 8;
      const boxMaxY = pipe.gapCenter + pipe.gapHeight / 2 - this.mysteryBoxSize;
      const boxY = boxMaxY > boxMinY
        ? boxMinY + Math.random() * (boxMaxY - boxMinY)
        : pipe.gapCenter;

      this.mysteryBoxes.push({
        x: pipeX,
        y: boxY,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    } else if (pipe.hasCoin) {
      const coinMinY = pipe.gapCenter - pipe.gapHeight / 2 + GAME_CONFIG.coin.size + 10;
      const coinMaxY = pipe.gapCenter + pipe.gapHeight / 2 - GAME_CONFIG.coin.size;
      pipe.coinY = coinMinY + Math.random() * (coinMaxY - coinMinY);

      this.coins.push({
        x: pipeX,
        y: pipe.coinY,
        collected: false,
      });
    }

    this.pipes.push(pipe);
  }

  _updateCoins(dt) {
    if (this.isColliding) return;
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      coin.x -= this.pipeSpeed * dt;

      if (coin.x + GAME_CONFIG.coin.size < -50) {
        this.coins.splice(i, 1);
      }
    }
  }

  _updateMysteryBoxes(dt) {
    if (this.isColliding) return;
    for (let i = this.mysteryBoxes.length - 1; i >= 0; i--) {
      const box = this.mysteryBoxes[i];
      box.x -= this.pipeSpeed * dt;

      if (box.x + this.mysteryBoxSize < -50) {
        this.mysteryBoxes.splice(i, 1);
      }
    }
  }

  _updateHearts(dt) {
    if (this.isColliding) return;
    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const heart = this.hearts[i];
      heart.x -= this.pipeSpeed * dt;

      if (heart.x + this.heartSize < -50) {
        this.hearts.splice(i, 1);
      }
    }
  }

  _updateFloatingTexts(dt) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 42 * dt;
      ft.life -= dt;
      ft.alpha = Math.max(0, ft.life / ft.maxLife);
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
      p.alpha = p.life / p.maxLife;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  _updateEnvironment(dt) {
    if (!this.environment) return;
    // collision ho rahi ho to background bhi ruk jaye
    if (this.isColliding) return;
    this.environment.update(dt, this.pipeSpeed);
  }

  _updateDifficulty(dt) {
    this.difficultyTimer += dt * 1000;

    if (this.difficultyTimer >= GAME_CONFIG.pipe.difficultyIncreaseInterval) {
      this.difficultyTimer = 0;
      this.pipeSpeed = Math.min(
        this.pipeSpeed + GAME_CONFIG.pipe.speedIncreasePerInterval * this.speedFactor,
        this.endPipeSpeed
      );
      this.pipeGapHeight = Math.max(
        this.pipeGapHeight - GAME_CONFIG.pipe.gapDecreasePerInterval,
        Math.max(GAME_CONFIG.pipe.minGapHeight, RAMP.minGap)
      );
    }
  }

  _checkCollisions() {
    if (!this.bird.alive || this.isColliding) return;

    const birdRect = this.bird.getCollisionRect();

    // 2s invincibility ke dauran pipe collision skip (par coins / mystery box / heart collect honge)
    if (!this.invincible) {
      for (const pipe of this.pipes) {
        const pipeLeft = pipe.x - GAME_CONFIG.pipe.width / 2;
        const pipeRight = pipe.x + GAME_CONFIG.pipe.width / 2;
        const gapTop = pipe.gapCenter - pipe.gapHeight / 2;
        const gapBottom = pipe.gapCenter + pipe.gapHeight / 2;

        if (birdRect.x + birdRect.width > pipeLeft && birdRect.x < pipeRight) {
          if (birdRect.y < gapTop || birdRect.y + birdRect.height > gapBottom) {
            this._handleCollision();
            return;
          }
        }
      }
    }

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      const r = GAME_CONFIG.coin.size / 2 - 10;          // coin ka radius (16)
      const halfW = this.bird.width / 2;            // bird ka poora dikhne wala size
      const halfH = this.bird.height / 2;

      // bird ke dabbe me coin ke center ke sabse paas ka point
      const nearestX = Math.max(this.bird.x - halfW, Math.min(coin.x, this.bird.x + halfW));
      const nearestY = Math.max(this.bird.y - halfH, Math.min(coin.y, this.bird.y + halfH));
      const dx = coin.x - nearestX;
      const dy = coin.y - nearestY;

      if (dx * dx + dy * dy <= r * r) {
        this._collectCoin(i);
      }
    }

    for (let i = this.mysteryBoxes.length - 1; i >= 0; i--) {
      const box = this.mysteryBoxes[i];
      const r = this.mysteryBoxSize / 2 - 4;
      const halfW = this.bird.width / 2;
      const halfH = this.bird.height / 2;

      const nearestX = Math.max(this.bird.x - halfW, Math.min(box.x, this.bird.x + halfW));
      const nearestY = Math.max(this.bird.y - halfH, Math.min(box.y, this.bird.y + halfH));
      const dx = box.x - nearestX;
      const dy = box.y - nearestY;

      if (dx * dx + dy * dy <= r * r) {
        this._collectMysteryBox(i);
      }
    }

    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const heart = this.hearts[i];
      const r = this.heartSize / 2 - 4;
      const halfW = this.bird.width / 2;
      const halfH = this.bird.height / 2;

      const nearestX = Math.max(this.bird.x - halfW, Math.min(heart.x, this.bird.x + halfW));
      const nearestY = Math.max(this.bird.y - halfH, Math.min(heart.y, this.bird.y + halfH));
      const dx = heart.x - nearestX;
      const dy = heart.y - nearestY;

      if (dx * dx + dy * dy <= r * r) {
        this._collectHeart(i);
      }
    }

  }

  _checkBoundaries() {
    if (this.bird.y - this.bird.collisionHeight / 2 < 0) {
      this.bird.y = this.bird.collisionHeight / 2;
      this.bird.velocity = 0;
    }

    const canvasHeight = this.height / this.scale;
    const groundY = this.environment ? this.environment.getGroundY(canvasHeight) : canvasHeight - 65;
    if (this.bird.y + this.bird.collisionHeight / 2 > groundY) {
      this.bird.y = groundY - this.bird.collisionHeight / 2;
      this._handleCollision();
    }
  }

  _handleCollision() {
    if (this.isColliding || this.invincible) return;

    this.currentLives--;
    this._notifyLifeChange(this.currentLives);

    // Agar abhi bhi 1 ya zyada life bachi hai:
    // koi sound/particles/knockback/freeze/respawn nahi — sirf stars + 2s invincibility (pipes aage jaate rahenge)
    if (this.currentLives > 0) {
      if (this.birdLives > 1 && this.currentLives < this.birdLives && this.nextHeartScore === null) {
        this.nextHeartScore = this.score + 50;
      }
      this.invincible = true;
      this.invincibilityTimer = 2000;
      this.collisionEffect = {
        active: true,
        timer: GAME_CONFIG.bird.collisionStarDuration,
        duration: GAME_CONFIG.bird.collisionStarDuration,
        stars: Array.from({ length: GAME_CONFIG.bird.collisionStarsCount }, (_, i) => ({
          angle: (i / GAME_CONFIG.bird.collisionStarsCount) * Math.PI * 2,
        })),
      };
      return;
    }

    // Aakhiri life khatam (0): normal collision animation + Game Over
    this.isColliding = true;
    audioManager.playCollision();

    // 1. Bird moves backwards approximately 10px
    this.bird.x = Math.max(20, this.bird.x - GAME_CONFIG.bird.collisionKnockback);
    // 3. Bird begins falling under gravity
    this.bird.velocity = 120;
    // 5. Normal flying animation pauses during collision animation
    this.bird.animPaused = true;
    this.bird.animPausedFrame = this.bird.frame;

    // 2. 3-4 stars appear and orbit above its head
    this.collisionEffect = {
      active: true,
      timer: GAME_CONFIG.bird.collisionStarDuration,
      duration: GAME_CONFIG.bird.collisionStarDuration,
      stars: Array.from({ length: GAME_CONFIG.bird.collisionStarsCount }, (_, i) => ({
        angle: (i / GAME_CONFIG.bird.collisionStarsCount) * Math.PI * 2,
      })),
    };

    this._createCollisionParticles();
  }

  _createCollisionParticles() {
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14;
      const speed = 100 + Math.random() * 180;
      this.particles.push({
        x: this.bird.x,
        y: this.bird.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 80,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        alpha: 1,
        color: GAME_CONFIG.birds[this.selectedBird]?.color || '#FFD700',
        size: 3 + Math.random() * 3,
      });
    }
  }

  _respawnBird() {
    this.bird.x = GAME_CONFIG.bird.startX;
    this.bird.y = GAME_CONFIG.bird.startY;
    this.bird.velocity = 0;
    this.bird.rotation = 0;
    this.bird.alive = true;
    this.bird.frame = 1;
    this.bird.frameIndex = 0;
    this.bird.frameTimer = 0;
    this.bird.animPaused = false;

    // Clear old pipes and uncollected coins from previous run
    this.pipes = [];
    this.coins = [];
    this.mysteryBoxes = [];
    this.hearts = [];
    this.pipeSpawnTimer = GAME_CONFIG.pipe.initialDelay / this.speedFactor;
  }

  _collectCoin(index) {
    const coin = this.coins[index];
    if (!coin || coin.collected) return;
    coin.collected = true;
    this.coins.splice(index, 1);

    const value = GAME_CONFIG.gameplay.coinValue;
    this.runCoins += value;
    this.coinsCollected += value;
    this._unsavedCoins += value; // har coin par localStorage/App re-render nahi -> pause/gameover/destroy par save
    this._unsavedMissionCoins += value;
    this._notifyCoinChange(this.runCoins);

    audioManager.playCoinCollect();
    this._createCoinParticles(coin.x, coin.y);
  }

  _createCoinParticles(x, y, color = '#FFD700') {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const speed = 50 + Math.random() * 100;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.3 + Math.random() * 0.3,
        maxLife: 0.6,
        alpha: 1,
        color,
        size: 2 + Math.random() * 2,
      });
    }
  }

  _collectHeart(index) {
    const heart = this.hearts[index];
    if (!heart || heart.collected) return;
    heart.collected = true;
    this.hearts.splice(index, 1);

    if (this.currentLives < this.birdLives) {
      this.currentLives++;
      this._notifyLifeChange(this.currentLives);
    }

    // Lives full ho gayi to ab heart nahi aayega; abhi bhi kam ho to 50 pipes baad next heart
    this.nextHeartScore = this.currentLives < this.birdLives ? this.score + 50 : null;

    audioManager.playCoinCollect();
    this._createCoinParticles(heart.x, heart.y, '#FF5C77');
    this.floatingTexts.push({
      x: heart.x,
      y: heart.y - 14,
      text: '+1 ♥',
      life: 0.9,
      maxLife: 0.9,
      alpha: 1,
    });
  }

  _collectMysteryBox(index) {
    const box = this.mysteryBoxes[index];
    if (!box || box.collected) return;
    box.collected = true;
    this.mysteryBoxes.splice(index, 1);

    // 10 se 50 ke beech random coins
    const reward = 10 + Math.floor(Math.random() * 41);
    this.runCoins += reward;
    this.coinsCollected += reward;
    this._unsavedCoins += reward; // batched save -> mystery box par stutter nahi
    this._unsavedMissionCoins += reward;
    this._unsavedMysteryBoxes += 1;
    this._notifyCoinChange(this.runCoins);

    audioManager.playCoinCollect();
    this._createCoinParticles(box.x, box.y);
    this.floatingTexts.push({
      x: box.x,
      y: box.y - 14,
      text: `+${reward}`,
      life: 0.9,
      maxLife: 0.9,
      alpha: 1,
    });
  }

  _addScore(points) {
    this.score += points;
    this._unsavedPipes += points;
    this.environment?.setScore?.(this.score);
    this._notifyScoreChange(this.score);
    audioManager.playPipeCross();

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
  }

  _render() {
    const ctx = this.ctx;
    const scale = this.scale;
    const canvasWidth = this.width / scale;
    const canvasHeight = this.height / scale;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.scale(scale, scale);

    // 1-5: Environmental background layers (sky, sun/moon, clouds, mountains, trees)
    if (this.environment) {
      this.environment.renderBackground(ctx, canvasWidth, canvasHeight);
    }

    // 6: Pipes (Glossy 3D theme pipes)
    this._renderPipes(ctx, canvasWidth, canvasHeight);

    // Coins
    this._renderCoins(ctx);

    // Mystery boxes
    this._renderMysteryBoxes(ctx);

    // Heart pickups
    this._renderHearts(ctx);

    // 7: Bird & Collision stars
    this.bird.render(ctx);

    // 8: Foreground particles
    this._renderParticles(ctx);
    this._renderFloatingTexts(ctx);

    // 9: Ground layer (in front of pipes and background)
    if (this.environment) {
      this.environment.renderGround(ctx, canvasWidth, canvasHeight);
    }

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _renderPipes(ctx, canvasWidth, canvasHeight) {
    const pipeColors = {
      morning: {
        shadow: '#0D4721',
        dark: '#145A32',
        body: '#1E8449',
        highlight: '#2ECC71',
        specular: '#A9DFBF',
        cap: '#27AE60',
      },
      midnight: {
        shadow: '#0B132B',
        dark: '#1C2541',
        body: '#3A506B',
        highlight: '#00F0FF',
        specular: '#80F7FF',
        cap: '#486581',
      },
      evening: {
        shadow: '#4A0E2E',
        dark: '#6C1A4A',
        body: '#A22363',
        highlight: '#FF6B35',
        specular: '#FFD180',
        cap: '#C2185B',
      },
    };

    const colors = pipeColors[this.selectedWorld] || pipeColors.morning;
    const pipeWidth = GAME_CONFIG.pipe.width;
    const capHeight = 32;
    const capExtra = 12; // 6px each side
    const pxScale = this.dpr * this.scale || 1;

    // Gradients ek hi baar local space (0..pipeWidth) me banao -> har frame naye object nahi bante
    // aur highlight stripe/border/gradient sab saath lock rehte hain (left-right shimmer khatam)
    if (!this._pipeGradCache || this._pipeGradCache.world !== this.selectedWorld) {
      const bodyGrad = ctx.createLinearGradient(0, 0, pipeWidth, 0);
      bodyGrad.addColorStop(0, colors.shadow);
      bodyGrad.addColorStop(0.18, colors.dark);
      bodyGrad.addColorStop(0.38, colors.body);
      bodyGrad.addColorStop(0.55, colors.highlight);
      bodyGrad.addColorStop(0.70, colors.specular);
      bodyGrad.addColorStop(0.85, colors.body);
      bodyGrad.addColorStop(1, colors.shadow);

      const capGrad = ctx.createLinearGradient(-capExtra / 2, 0, pipeWidth + capExtra / 2, 0);
      capGrad.addColorStop(0, colors.shadow);
      capGrad.addColorStop(0.18, colors.dark);
      capGrad.addColorStop(0.38, colors.cap);
      capGrad.addColorStop(0.55, colors.highlight);
      capGrad.addColorStop(0.70, colors.specular);
      capGrad.addColorStop(0.85, colors.cap);
      capGrad.addColorStop(1, colors.shadow);

      this._pipeGradCache = { world: this.selectedWorld, bodyGrad, capGrad };
    }
    const { bodyGrad, capGrad } = this._pipeGradCache;

    for (const pipe of this.pipes) {
      // Screen device-pixel par snap -> poora pipe ek solid piece ki tarah smooth chalega
      const pipeLeft = Math.round((pipe.x - pipeWidth / 2) * pxScale) / pxScale;
      const gapTop = pipe.gapCenter - pipe.gapHeight / 2;
      const gapBottom = pipe.gapCenter + pipe.gapHeight / 2;

      ctx.save();
      ctx.translate(pipeLeft, 0);

      // Top Pipe Body
      const topHeight = gapTop - capHeight;
      if (topHeight > 0) {
        ctx.fillStyle = bodyGrad;
        ctx.fillRect(0, 0, pipeWidth, topHeight);

        // Specular highlight stripe
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fillRect(pipeWidth * 0.58, 0, pipeWidth * 0.1, topHeight);
      }

      // Top Pipe Cap Lip
      const topCapY = gapTop - capHeight;
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.roundRect(-capExtra / 2, topCapY, pipeWidth + capExtra, capHeight, 4);
      ctx.fill();

      // Cap inner lip line
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(-capExtra / 2 + 2, gapTop - 3, pipeWidth + capExtra - 4, 3);

      // Bottom Pipe Cap Lip
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.roundRect(-capExtra / 2, gapBottom, pipeWidth + capExtra, capHeight, 4);
      ctx.fill();

      // Cap inner lip line
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(-capExtra / 2 + 2, gapBottom, pipeWidth + capExtra - 4, 3);

      // Bottom Pipe Body (extends down through ground)
      const bottomBodyY = gapBottom + capHeight;
      const bottomHeight = Math.max(0, canvasHeight - bottomBodyY);
      if (bottomHeight > 0) {
        ctx.fillStyle = bodyGrad;
        ctx.fillRect(0, bottomBodyY, pipeWidth, bottomHeight);

        // Specular highlight stripe
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fillRect(pipeWidth * 0.58, bottomBodyY, pipeWidth * 0.1, bottomHeight);
      }

      ctx.restore();
    }
  }

  _renderCoins(ctx) {
    const coinImg = assetRegistry.getImage('coin') || assetRegistry.getImage('coin_1');
    const size = GAME_CONFIG.coin.size;

    for (const coin of this.coins) {
      if (coin.collected) continue;

      if (coinImg) {
        ctx.drawImage(
          coinImg,
          coin.x - size / 2,
          coin.y - size / 2,
          size,
          size
        );
      } else {
        ctx.save();
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  _buildMysteryBoxSprite() {
    // Ek hi baar offscreen canvas par mystery box sprite banate hain -> zero lag
    const S = 96;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const g = c.getContext('2d');

    // Soft golden aura behind box
    const aura = g.createRadialGradient(S / 2, S / 2, 16, S / 2, S / 2, 46);
    aura.addColorStop(0, 'rgba(255, 215, 70, 0.55)');
    aura.addColorStop(0.65, 'rgba(255, 190, 40, 0.16)');
    aura.addColorStop(1, 'rgba(255, 190, 40, 0)');
    g.fillStyle = aura;
    g.fillRect(0, 0, S, S);

    const bx = 14, by = 14, bw = 68, bh = 68, rad = 12;

    // Outer dark crisp outline
    g.fillStyle = '#1E1033';
    g.beginPath();
    g.roundRect(bx - 3, by - 3, bw + 6, bh + 6, rad + 2);
    g.fill();

    // Gold metallic frame
    const frameGrad = g.createLinearGradient(bx, by, bx, by + bh);
    frameGrad.addColorStop(0, '#FFF1A8');
    frameGrad.addColorStop(0.35, '#FFC938');
    frameGrad.addColorStop(0.75, '#E09100');
    frameGrad.addColorStop(1, '#9E5B00');
    g.fillStyle = frameGrad;
    g.beginPath();
    g.roundRect(bx, by, bw, bh, rad);
    g.fill();

    // Inner deep royal-purple glossy panel
    const ix = bx + 7, iy = by + 7, iw = bw - 14, ih = bh - 14;
    const panelGrad = g.createLinearGradient(ix, iy, ix, iy + ih);
    panelGrad.addColorStop(0, '#8E3BFF');
    panelGrad.addColorStop(0.45, '#5B1FBF');
    panelGrad.addColorStop(1, '#32106F');
    g.fillStyle = panelGrad;
    g.beginPath();
    g.roundRect(ix, iy, iw, ih, 8);
    g.fill();

    // Glossy top sheen inside panel
    const sheen = g.createLinearGradient(ix, iy, ix, iy + ih * 0.45);
    sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sheen;
    g.beginPath();
    g.roundRect(ix + 2, iy + 2, iw - 4, ih * 0.42, 6);
    g.fill();

    // Corner gold rivets
    g.fillStyle = '#FFF5C2';
    for (const [rx, ry] of [[bx + 5, by + 5], [bx + bw - 5, by + 5], [bx + 5, by + bh - 5], [bx + bw - 5, by + bh - 5]]) {
      g.beginPath();
      g.arc(rx, ry, 2.2, 0, Math.PI * 2);
      g.fill();
    }

    // Bold golden "?" mark
    g.font = '900 40px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeStyle = '#240C4A';
    g.strokeText('?', S / 2, S / 2 + 2);
    const qGrad = g.createLinearGradient(S / 2, 28, S / 2, 68);
    qGrad.addColorStop(0, '#FFF9C4');
    qGrad.addColorStop(0.5, '#FFD54F');
    qGrad.addColorStop(1, '#FF9800');
    g.fillStyle = qGrad;
    g.fillText('?', S / 2, S / 2 + 2);

    return c;
  }

  _renderMysteryBoxes(ctx) {
    if (!this.mysteryBoxes.length) return;
    if (!this._mysteryBoxSprite) {
      this._mysteryBoxSprite = this._buildMysteryBoxSprite();
    }
    const drawSize = this.mysteryBoxSize + 10; // aura padding included
    const now = performance.now() * 0.005;
    for (const box of this.mysteryBoxes) {
      if (box.collected) continue;
      const bob = Math.sin(now + box.phase) * 3;
      ctx.drawImage(
        this._mysteryBoxSprite,
        box.x - drawSize / 2,
        box.y + bob - drawSize / 2,
        drawSize,
        drawSize
      );
    }
  }

  _buildHeartSprite() {
    // Ek hi baar offscreen canvas par heart sprite banta hai -> zero lag
    const S = 96;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const g = c.getContext('2d');

    const aura = g.createRadialGradient(S / 2, S / 2, 12, S / 2, S / 2, 46);
    aura.addColorStop(0, 'rgba(255, 80, 110, 0.52)');
    aura.addColorStop(0.65, 'rgba(255, 60, 95, 0.14)');
    aura.addColorStop(1, 'rgba(255, 60, 95, 0)');
    g.fillStyle = aura;
    g.fillRect(0, 0, S, S);

    const drawHeart = () => {
      g.beginPath();
      g.moveTo(48, 76);
      g.bezierCurveTo(48, 76, 16, 56, 16, 36);
      g.bezierCurveTo(16, 22, 27, 16, 36, 16);
      g.bezierCurveTo(42, 16, 46, 20, 48, 25);
      g.bezierCurveTo(50, 20, 54, 16, 60, 16);
      g.bezierCurveTo(69, 16, 80, 22, 80, 36);
      g.bezierCurveTo(80, 56, 48, 76, 48, 76);
      g.closePath();
    };

    // Crisp dark outline
    drawHeart();
    g.lineWidth = 8;
    g.lineJoin = 'round';
    g.strokeStyle = '#3B0818';
    g.stroke();

    // Glossy ruby-red heart fill
    const grad = g.createLinearGradient(48, 16, 48, 76);
    grad.addColorStop(0, '#FF8FA3');
    grad.addColorStop(0.35, '#FF3B5C');
    grad.addColorStop(1, '#B80F33');
    drawHeart();
    g.fillStyle = grad;
    g.fill();

    // Cute white shine highlight
    g.fillStyle = 'rgba(255, 255, 255, 0.55)';
    g.beginPath();
    g.ellipse(31, 30, 7, 4.5, -0.55, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  _renderHearts(ctx) {
    if (!this.hearts.length) return;
    if (!this._heartSprite) {
      this._heartSprite = this._buildHeartSprite();
    }
    const drawSize = this.heartSize + 10;
    const now = performance.now() * 0.005;
    for (const heart of this.hearts) {
      if (heart.collected) continue;
      const bob = Math.sin(now + heart.phase) * 3;
      ctx.drawImage(
        this._heartSprite,
        heart.x - drawSize / 2,
        heart.y + bob - drawSize / 2,
        drawSize,
        drawSize
      );
    }
  }

  _renderFloatingTexts(ctx) {
    if (!this.floatingTexts.length) return;
    ctx.save();
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = ft.alpha;
      // strokeText ki jagah simple offset shadow fillText (Android Skia GPU par bahut tez)
      ctx.fillStyle = 'rgba(20, 12, 40, 0.8)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 2);
      ctx.fillStyle = '#FFE45E';
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  _renderParticles(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  setEnvironment(env) {
    this.environment = env;
  }

  onGameOver(callback) {
    this.callbacks.onGameOver = callback;
  }

  onScoreChange(callback) {
    this.callbacks.onScoreChange = callback;
  }

  onCoinCollect(callback) {
    this.callbacks.onCoinCollect = callback;
  }

  onLifeChange(callback) {
    this.callbacks.onLifeChange = callback;
  }

  onStateChange(callback) {
    this.callbacks.onStateChange = callback;
  }

  onCountdown(callback) {
    this.callbacks.onCountdown = callback;
  }

  _notifyCountdown(n) {
    if (this.callbacks.onCountdown) {
      this.callbacks.onCountdown(n);
    }
  }

  _notifyGameOver(score, bestScore, runCoins) {
    if (this.callbacks.onGameOver) {
      this.callbacks.onGameOver(score, bestScore, runCoins);
    }
  }

  _notifyScoreChange(score) {
    if (this.callbacks.onScoreChange) {
      this.callbacks.onScoreChange(score);
    }
  }

  _notifyCoinChange(coins) {
    if (this.callbacks.onCoinCollect) {
      this.callbacks.onCoinCollect(coins);
    }
  }

  _notifyLifeChange(lives) {
    if (this.callbacks.onLifeChange) {
      this.callbacks.onLifeChange(lives);
    }
  }

  _notifyStateChange(state) {
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(state);
    }
  }

  getState() {
    return this.gameState;
  }

  getScore() {
    return this.score;
  }

  getBestScore() {
    return this.bestScore;
  }

  getRunCoins() {
    return this.runCoins;
  }

  getTotalCoins() {
    return this.coinsCollected;
  }

  getLives() {
    return this.currentLives;
  }

  getMaxLives() {
    return this.birdLives;
  }

  destroy() {
    this.running = false;
    this._flushCoins();
    this._flushMissionProgress(false);
    window.removeEventListener('resize', this.resizeHandler);
    document.removeEventListener('visibilitychange', this.visibilityHandler);
    if (this.canvas) {
      this.canvas.removeEventListener('touchstart', this.touchHandler);
      this.canvas.removeEventListener('mousedown', this.clickHandler);
    }
    window.removeEventListener('keydown', this.keydownHandler);
    audioManager.stopMusic();
  }
}