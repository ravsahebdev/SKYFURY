import { GAME_CONFIG } from '../config/gameConfig.js';
import { persistence } from '../store/persistence.js';

class AudioManager {
  constructor() {
    this.sounds = new Map();
    this.music = null;
    this.musicGainNode = null;
    this.sfxGainNode = null;
    this.audioContext = null;
    this.masterVolume = GAME_CONFIG.audio.masterVolume;
    this.musicVolume = GAME_CONFIG.audio.musicVolume;
    this.sfxVolume = GAME_CONFIG.audio.sfxVolume;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.coinCollectCooldown = 0;
    this.coinCollectDebounce = GAME_CONFIG.coin.soundCooldown;
    this.initialized = false;
    this.initPromise = null;
    this.userInteracted = false;
    // Music tabhi bajta hai jab game chal raha ho (musicWanted) aur pause na ho (musicPaused)
    this.musicWanted = false;
    this.musicPaused = false;
    this.musicKey = 'background';
    // Background music ko Web Audio GainNode se bajate hain taaki mobile browsers volume ko ignore na karein
    this.musicArrayBuffer = null;
    this.musicBuffer = null;
    this.musicDecoding = false;
    this.musicOffset = 0;
    this.musicStartedAt = 0;
    // SFX ko Web Audio AudioBuffer se bajate hain -> 0 cloneNode() leak, 300+ score par smooth FPS
    this.sfxArrayBuffers = new Map();
    this.sfxBuffers = new Map();
    this.sfxDecoding = new Set();
  }

  init() {
    // Ek hi baar chalega (StrictMode me do baar call hone par bhi)
    if (!this.initPromise) {
      this.initPromise = (async () => {
        this._setupUserInteractionListener();
        this.syncFromPersistence();
        await this._loadSounds();
        this.initialized = true;
        this._syncMusic();
      })();
    }
    return this.initPromise;
  }

  // Storage se settings dobara padho (jaise Reset Progress ke baad)
  syncFromPersistence() {
    this.soundEnabled = persistence.getSoundEnabled();
    this.musicEnabled = persistence.getMusicEnabled();
    // Ab BG music aur SFX dono ke alag sliders hain, isliye master 1 rakha hai taaki purani value unhe dabaye na
    this.masterVolume = 1;
    this.musicVolume = persistence.getMusicVolume();
    this.sfxVolume = persistence.getSfxVolume();
    if (this.masterGainNode) {
      this.masterGainNode.gain.value = this.soundEnabled ? this.masterVolume : 0;
    }
    if (this.sfxGainNode) {
      this.sfxGainNode.gain.value = this.sfxVolume;
    }
    this._applyMusicVolume();
    this._syncMusic();
  }

  _setupUserInteractionListener() {
    const unlockAudio = () => {
      this.userInteracted = true;
      this._ensureAudioContext();
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
      document.removeEventListener('click', unlockAudio);
      document.removeEventListener('touchstart', unlockAudio);
      document.removeEventListener('keydown', unlockAudio);
    };
    
    document.addEventListener('click', unlockAudio, { once: true, passive: true });
    document.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
    document.addEventListener('keydown', unlockAudio, { once: true });
  }

  _ensureAudioContext() {
    if (this.audioContext) {
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
      return;
    }
    
    if (!this.userInteracted) {
      return;
    }
    
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      this.masterGainNode = this.audioContext.createGain();
      this.musicGainNode = this.audioContext.createGain();
      this.sfxGainNode = this.audioContext.createGain();
      
      this.masterGainNode.connect(this.audioContext.destination);
      this.musicGainNode.connect(this.masterGainNode);
      this.sfxGainNode.connect(this.masterGainNode);
      
      this.masterGainNode.gain.value = this.soundEnabled ? this.masterVolume : 0;
      this.musicGainNode.gain.value = this._getMusicGain();
      this.sfxGainNode.gain.value = this.sfxVolume;
      this._decodeMusicBuffer();
      this._decodeSfxBuffers();
    } catch (e) {
      console.warn('Web Audio API not available:', e);
      this.audioContext = null;
    }
    
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(() => {});
    }
  }

  async _loadSounds() {
    const audioConfig = GAME_CONFIG.assetManifest.audio;
    const soundKeys = ['background', 'flap', 'coinCollect', 'collision', 'gameOver', 'purchase'];
    
    for (const key of soundKeys) {
      const config = audioConfig[key];
      if (!config) continue;
      
      const src = `${audioConfig.path}${config.file}.${config.ext}`;
      
      try {
        const audio = new Audio();
        audio.preload = 'auto';
        audio.src = src;
        
        await new Promise((resolve) => {
          audio.oncanplaythrough = () => resolve();
          audio.onerror = () => resolve(); // don't block initialization on network error
          audio.load();
          setTimeout(() => resolve(), 3000);
        });
        
        this.sounds.set(key, audio);
        if (key === 'background') {
          this._loadMusicArrayBuffer(src);
        } else {
          this._loadSfxArrayBuffer(key, src);
        }
      } catch {
        const silentAudio = new Audio();
        this.sounds.set(key, silentAudio);
      }
    }
  }

  _fallbackInit() {
    this.initialized = true;
  }

  _playWithWebAudio(key, options = {}) {
    if (!this.audioContext || !this.sounds.has(key)) return null;
    
    const source = this.audioContext.createBufferSource();
    const buffer = this.sounds.get(key);
    
    if (buffer instanceof AudioBuffer) {
      source.buffer = buffer;
    } else if (buffer instanceof HTMLAudioElement) {
      return this._playHtmlAudio(key, options);
    }
    
    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = options.volume ?? 1;
    
    if (options.loop) {
      source.loop = true;
    }
    
    source.connect(gainNode);
    gainNode.connect(options.isMusic ? this.musicGainNode : this.sfxGainNode);
    source.start(0, options.offset || 0);
    
    return { source, gainNode, stop: () => source.stop() };
  }

  _playHtmlAudio(key, options = {}) {
    const audio = this.sounds.get(key);
    if (!audio) return null;
    
    const clone = audio.cloneNode();
    const vol = options.isMusic
      ? (options.volume ?? 1) * this._getMusicElementVolume()
      : (options.volume ?? 1) * this.sfxVolume * this.masterVolume;
    clone.volume = Math.max(0, Math.min(1, vol));
    clone.loop = options.loop || false;
    clone.muted = !this.soundEnabled || (options.isMusic && (!this.musicEnabled || this.masterVolume <= 0));
    
    const playPromise = clone.play();
    if (playPromise) {
      playPromise.catch(_e => {
        // Silently handle play failures due to autoplay policy
      });
    }
    clone.onended = () => {
      clone.onended = null;
      clone.src = '';
    };
    
    return {
      element: clone,
      stop: () => { clone.pause(); clone.currentTime = 0; },
      setVolume: (v) => { clone.volume = v; }
    };
  }

  play(key, options = {}) {
    if (!this.soundEnabled && !options.force) return null;
    if (options.isMusic && !this.musicEnabled) return null;
    
    this._ensureAudioContext();
    
    return this._playWithWebAudio(key, options) || this._playHtmlAudio(key, options);
  }

  // ---- MUSIC ----
  // Perceptual (squared) volume curve sirf background music ke liye:
  // 100% par full, par 5% par sach me halka sound (mobile speaker full volume par bhi).
  _getMusicGain() {
    if (!this.soundEnabled || !this.musicEnabled || this.musicVolume <= 0) return 0;
    return this.musicVolume * this.musicVolume;
  }

  _getMusicElementVolume() {
    if (!this.soundEnabled || !this.musicEnabled || this.musicVolume <= 0) return 0;
    return Math.max(0, Math.min(1, this.musicVolume * this.musicVolume));
  }

  _loadMusicArrayBuffer(src) {
    if (this.musicArrayBuffer || this.musicBuffer || typeof fetch !== 'function') return;
    fetch(src)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (!buf) return;
        this.musicArrayBuffer = buf;
        this._decodeMusicBuffer();
      })
      .catch(() => {});
  }

  _decodeMusicBuffer() {
    if (!this.audioContext || !this.musicArrayBuffer || this.musicBuffer || this.musicDecoding) return;
    this.musicDecoding = true;
    const raw = this.musicArrayBuffer.slice(0);
    this.audioContext.decodeAudioData(raw)
      .then((decoded) => {
        this.musicBuffer = decoded;
        this.musicArrayBuffer = null;
        this.musicDecoding = false;
        // Agar HTMLAudio fallback chal raha ho to seamlessly Web Audio GainNode par shift karo
        if (this.music?.element && this._shouldPlayMusic()) {
          this.musicOffset = decoded.duration > 0 ? (this.music.element.currentTime || 0) % decoded.duration : 0;
          this._dropMusicElement();
          this._syncMusic();
        }
      })
      .catch(() => {
        this.musicDecoding = false;
      });
  }

  _startMusicBuffer() {
    if (!this.audioContext || !this.musicBuffer) return null;
    try {
      const source = this.audioContext.createBufferSource();
      source.buffer = this.musicBuffer;
      source.loop = true;
      source.connect(this.musicGainNode);
      const duration = this.musicBuffer.duration || 0;
      const offset = duration > 0 ? ((this.musicOffset % duration) + duration) % duration : 0;
      source.start(0, offset);
      this.musicStartedAt = this.audioContext.currentTime - offset;
      return {
        source,
        stop: () => {
          try { source.stop(); } catch {}
          try { source.disconnect(); } catch {}
        },
      };
    } catch {
      return null;
    }
  }

  // Music sirf tab bajna chahiye jab: game chal raha ho, pause na ho,
  // music ON ho aur sound ON ho. Har change ke baad _syncMusic() yahi check karta hai.
  _shouldPlayMusic() {
    return this.musicWanted && !this.musicPaused && this.musicEnabled && this.soundEnabled;
  }

  _syncMusic() {
    if (this._shouldPlayMusic()) {
      this._ensureAudioContext();
      this._applyMusicVolume();
      if (this.music?.source) {
        return;
      }
      if (this.music?.element) {
        if (this.music.element.paused) this.music.element.play().catch(() => {});
        return;
      }
      if (this.musicKey === 'background' && this.musicBuffer && this.audioContext) {
        this.music = this._startMusicBuffer();
      }
      if (!this.music) {
        this.music = this.play(this.musicKey, { isMusic: true, loop: true });
      }
    } else if (this.music?.source) {
      if (this.audioContext && this.musicBuffer?.duration) {
        const elapsed = Math.max(0, this.audioContext.currentTime - this.musicStartedAt);
        this.musicOffset = elapsed % this.musicBuffer.duration;
      }
      this._dropMusicElement();
    } else if (this.music?.element && !this.music.element.paused) {
      this.music.element.pause();
    }
  }

  _applyMusicVolume() {
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = this._getMusicGain();
    }
    if (this.music?.element) {
      const vol = this._getMusicElementVolume();
      this.music.element.volume = vol;
      this.music.element.muted = vol <= 0;
    }
  }

  // Game start hone par engine ye call karta hai
  playMusic(key = 'background') {
    this._dropMusicElement();
    this.musicOffset = 0;
    this.musicKey = key;
    this.musicWanted = true;
    this.musicPaused = false;
    this._syncMusic();
    return this.music;
  }

  _dropMusicElement() {
    if (this.music) {
      this.music.stop?.();
      this.music = null;
    }
  }

  // Game over / screen se bahar nikalne par
  stopMusic() {
    this.musicWanted = false;
    this.musicPaused = false;
    this.musicOffset = 0;
    this._dropMusicElement();
  }

  // Game pause hone par
  pauseMusic() {
    this.musicPaused = true;
    this._syncMusic();
  }

  // Game resume hone par
  resumeMusic() {
    this.musicPaused = false;
    this._syncMusic();
  }

  _loadSfxArrayBuffer(key, src) {
    if (this.sfxArrayBuffers.has(key) || this.sfxBuffers.has(key) || typeof fetch !== 'function') return;
    fetch(src)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (!buf) return;
        this.sfxArrayBuffers.set(key, buf);
        this._decodeSfxBuffer(key);
      })
      .catch(() => {});
  }

  _decodeSfxBuffers() {
    for (const key of this.sfxArrayBuffers.keys()) {
      this._decodeSfxBuffer(key);
    }
  }

  _decodeSfxBuffer(key) {
    if (!this.audioContext || !this.sfxArrayBuffers.has(key) || this.sfxBuffers.has(key) || this.sfxDecoding.has(key)) return;
    this.sfxDecoding.add(key);
    const raw = this.sfxArrayBuffers.get(key).slice(0);
    this.audioContext.decodeAudioData(raw)
      .then((decoded) => {
        this.sfxBuffers.set(key, decoded);
        this.sfxArrayBuffers.delete(key);
        this.sfxDecoding.delete(key);
      })
      .catch(() => {
        this.sfxDecoding.delete(key);
      });
  }

  _playSfxBuffer(key, options = {}) {
    const buffer = this.sfxBuffers.get(key);
    if (!buffer || !this.audioContext || !this.sfxGainNode) return null;
    try {
      const source = this.audioContext.createBufferSource();
      source.buffer = buffer;
      const gain = this.audioContext.createGain();
      gain.gain.value = options.volume ?? 1;
      source.connect(gain);
      gain.connect(this.sfxGainNode);
      source.onended = () => {
        try { source.disconnect(); } catch {}
        try { gain.disconnect(); } catch {}
      };
      source.start(0);
      return {
        source,
        stop: () => { try { source.stop(); } catch {} },
      };
    } catch {
      return null;
    }
  }

  playSfx(key, options = {}) {
    if (!this.soundEnabled && !options.force) return null;
    this._ensureAudioContext();
    const played = this._playSfxBuffer(key, options);
    if (played) return played;
    return this.play(key, { ...options, isMusic: false });
  }

  playFlap() {
    return this.playSfx('flap', { volume: 0.4 });
  }

  playPipeCross() {
    if (!this.soundEnabled) return null;
    this._ensureAudioContext();
    if (this.audioContext && this.audioContext.state === 'running') {
      try {
        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);
        gain.gain.setValueAtTime(0.25 * this.masterVolume * this.sfxVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(this.sfxGainNode || this.masterGainNode || this.audioContext.destination);
        osc.start(now);
        osc.stop(now + 0.11);
        return;
      } catch {}
    }
    return this.playSfx('pipeCross', { volume: 0.6 });
  }

  playCollision() {
    return this.playSfx('collision', { volume: 0.7 });
  }

  playGameOver() {
    return this.playSfx('gameOver', { volume: 0.8 });
  }

  playButtonClick() {
    if (!this.soundEnabled) return null;
    this._ensureAudioContext();
    if (this.audioContext && this.audioContext.state === 'running') {
      try {
        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
        gain.gain.setValueAtTime(0.2 * this.masterVolume * this.sfxVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(this.sfxGainNode || this.masterGainNode || this.audioContext.destination);
        osc.start(now);
        osc.stop(now + 0.05);
        return;
      } catch {}
    }
    return this.playSfx('buttonClick', { volume: 0.5 });
  }

  playCoinCollect() {
    const now = performance.now();
    if (now - (this.lastCoinCollectTime || 0) < this.coinCollectDebounce) {
      return;
    }
    this.lastCoinCollectTime = now;
    this.playSfx('coinCollect', { volume: 0.7 });
  }

  // Bird / world kharidne par (ek baar). File: public/assets/audio/purchase_success.mp3
  playPurchase() {
    if (!this.soundEnabled) return null;
    const audio = this.sounds.get('purchase');
    // File mil gayi to wahi bajegi, warna chhota synth chime (taaki silent na rahe)
    if (audio && audio.readyState > 0 && !audio.error) {
      return this.playSfx('purchase', { volume: 1 });
    }
    this._ensureAudioContext();
    if (this.audioContext && this.audioContext.state === 'running') {
      try {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        const now = this.audioContext.currentTime;
        notes.forEach((freq, idx) => {
          const osc = this.audioContext.createOscillator();
          const gain = this.audioContext.createGain();
          const t = now + idx * 0.1;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.25 * this.masterVolume * this.sfxVolume, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
          osc.connect(gain);
          gain.connect(this.sfxGainNode || this.masterGainNode || this.audioContext.destination);
          osc.start(t);
          osc.stop(t + 0.42);
        });
      } catch {}
    }
    return null;
  }

  playIntro() {
    if (!this.soundEnabled || !this.musicEnabled) return null;
    this._ensureAudioContext();
    if (this.audioContext && this.audioContext.state === 'running') {
      try {
        const notes = [392, 523.25, 659.25, 783.99, 1046.5];
        const now = this.audioContext.currentTime;
        notes.forEach((freq, idx) => {
          const osc = this.audioContext.createOscillator();
          const gain = this.audioContext.createGain();
          const startTime = now + idx * 0.12;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);
          gain.gain.setValueAtTime(0.15 * this.masterVolume * this.musicVolume, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
          osc.connect(gain);
          gain.connect(this.musicGainNode || this.masterGainNode || this.audioContext.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.36);
        });
        return;
      } catch {}
    }
    return this.playSfx('intro', { volume: 0.5 });
  }

  setMasterVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    persistence.setMasterVolume(this.masterVolume);
    
    if (this.masterGainNode) {
      this.masterGainNode.gain.value = this.soundEnabled ? this.masterVolume : 0;
    } else {
      for (const [, audio] of this.sounds) {
        if (audio instanceof HTMLAudioElement) {
          audio.volume = this.masterVolume * (audio.dataset.isMusic ? this.musicVolume : this.sfxVolume);
        }
      }
    }
    this._applyMusicVolume();
  }

  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    persistence.setMusicVolume(this.musicVolume);
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = this._getMusicGain();
    } else {
      for (const [, audio] of this.sounds) {
        if (audio instanceof HTMLAudioElement && audio.dataset?.isMusic) {
          audio.volume = this._getMusicElementVolume();
        }
      }
    }
    this._applyMusicVolume();
  }

  setSfxVolume(volume) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    persistence.setSfxVolume(this.sfxVolume);
    if (this.sfxGainNode) {
      this.sfxGainNode.gain.value = this.sfxVolume;
    } else {
      for (const [, audio] of this.sounds) {
        if (audio instanceof HTMLAudioElement && !audio.dataset?.isMusic) {
          audio.volume = this.masterVolume * this.sfxVolume;
        }
      }
    }
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
    persistence.setSoundEnabled(enabled);
    
    if (this.masterGainNode) {
      this.masterGainNode.gain.value = enabled ? this.masterVolume : 0;
    } else {
      for (const [, audio] of this.sounds) {
        if (audio instanceof HTMLAudioElement) {
          audio.muted = !enabled;
        }
      }
    }
    this._applyMusicVolume();
    this._syncMusic();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    persistence.setMusicEnabled(enabled);
    // Settings/Home me toggle karne par music nahi bajega, sirf game ke andar
    this._applyMusicVolume();
    this._syncMusic();
  }

  toggleSound() {
    this.setSoundEnabled(!this.soundEnabled);
    return this.soundEnabled;
  }

  toggleMusic() {
    this.setMusicEnabled(!this.musicEnabled);
    return this.musicEnabled;
  }

  getMasterVolume() {
    return this.masterVolume;
  }

  getMusicVolume() {
    return this.musicVolume;
  }

  getSfxVolume() {
    return this.sfxVolume;
  }

  isSoundEnabled() {
    return this.soundEnabled;
  }

  isMusicEnabled() {
    return this.musicEnabled;
  }

  suspend() {
    if (this.audioContext && this.audioContext.state === 'running') {
      this.audioContext.suspend();
    }
  }

  resume() {
    this._ensureAudioContext();
  }

  destroy() {
    this.stopMusic();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.sounds.clear();
    this.initialized = false;
    this.initPromise = null;
    this.musicWanted = false;
    this.musicPaused = false;
    this.musicOffset = 0;
    this.musicBuffer = null;
    this.musicArrayBuffer = null;
    this.musicDecoding = false;
  }
}

export const audioManager = new AudioManager();