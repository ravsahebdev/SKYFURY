import { GAME_CONFIG } from '../config/gameConfig.js';

// ---- Anti-tamper: values obfuscated + signed ----
// Koi DevTools se value badle to signature match nahi hoga aur wo value
// ignore ho jayegi (default wapas aayega). Casual cheating rokta hai.
const SECRET = 'sf#9Kx!2vQ7mZ_skyfury_v1';

function hash(str) {
  // cyrb53 (fast, sync)
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

function xor(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    out += String.fromCharCode(str.charCodeAt(i) ^ SECRET.charCodeAt(i % SECRET.length) & 127);
  }
  return out;
}

function encode(key, plain) {
  const payload = btoa(xor(encodeURIComponent(plain)));
  return `${payload}.${hash(`${key}|${payload}|${SECRET}`)}`;
}

// Tampered / unsigned / corrupt => null
function decode(key, raw) {
  if (typeof raw !== 'string') return null;
  const i = raw.lastIndexOf('.');
  if (i < 0) return null;
  const payload = raw.slice(0, i);
  if (hash(`${key}|${payload}|${SECRET}`) !== raw.slice(i + 1)) return null;
  try {
    return decodeURIComponent(xor(atob(payload)));
  } catch {
    return null;
  }
}

class PersistenceManager {
  constructor() {
    this.storage = this._getStorage();
    this.listeners = new Map();
    this._initDefaults();
  }

  _getStorage() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return localStorage;
    } catch {
      console.warn('localStorage not available, using memory fallback');
      return new Map();
    }
  }

  _initDefaults() {
    const isTesting = GAME_CONFIG.testing?.enabled;
    const testingCoins = GAME_CONFIG.testing?.initialCoins || 100000;
    const testingKey = 'skyfury_testing_mode_initialized_v2';

    const defaults = {
      [GAME_CONFIG.storage.keys.bestScore]: 0,
      [GAME_CONFIG.storage.keys.totalCoins]: isTesting ? testingCoins : 0,
      [GAME_CONFIG.storage.keys.unlockedBirds]: JSON.stringify(GAME_CONFIG.storage.defaultUnlockedBirds || ['classic']),
      [GAME_CONFIG.storage.keys.unlockedWorlds]: JSON.stringify(GAME_CONFIG.storage.defaultUnlockedWorlds || ['morning']),
      [GAME_CONFIG.storage.keys.selectedBird]: GAME_CONFIG.storage.defaultSelectedBird || 'classic',
      [GAME_CONFIG.storage.keys.selectedWorld]: GAME_CONFIG.storage.defaultSelectedWorld || 'morning',
      [GAME_CONFIG.storage.keys.soundEnabled]: (GAME_CONFIG.storage.defaultSoundEnabled ?? true).toString(),
      [GAME_CONFIG.storage.keys.musicEnabled]: (GAME_CONFIG.storage.defaultMusicEnabled ?? true).toString(),
      [GAME_CONFIG.storage.keys.masterVolume]: (GAME_CONFIG.storage.defaultMasterVolume ?? 0.7).toString(),
      [GAME_CONFIG.storage.keys.musicVolume]: (GAME_CONFIG.storage.defaultMusicVolume ?? 0.35).toString(),
      [GAME_CONFIG.storage.keys.sfxVolume]: (GAME_CONFIG.storage.defaultSfxVolume ?? 0.6).toString(),
    };

    for (const [key, value] of Object.entries(defaults)) {
      if (!this.has(key) || this._readRaw(key) === null) {
        this.set(key, value);
      }
    }

    // When testing mode is enabled, ensure old localStorage does not prevent the testing balance
    const testingDone = this._readRaw(testingKey) !== null;
    if (isTesting && !testingDone) {
      this.set(GAME_CONFIG.storage.keys.totalCoins, testingCoins);
      this.set(testingKey, 'true');
    } else if (!isTesting && this.has(testingKey)) {
      this.remove(testingKey);
    }
  }

  // Decoded + verified string value, or null if missing/tampered
  _readRaw(key) {
    const raw = this.storage instanceof Map ? this.storage.get(key) : this.storage.getItem(key);
    if (raw === null || raw === undefined) return null;
    return decode(key, raw);
  }

  has(key) {
    if (this.storage instanceof Map) {
      return this.storage.has(key);
    }
    return this.storage.getItem(key) !== null;
  }

  get(key, defaultValue = null) {
    try {
      const value = this._readRaw(key);

      if (value === null || value === undefined) {
        return defaultValue;
      }

      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (e) {
      console.error(`Error reading ${key}:`, e);
      return defaultValue;
    }
  }

  set(key, value) {
    try {
      const plain = typeof value === 'object' ? JSON.stringify(value) : String(value);
      const serialized = encode(key, plain);
      if (this.storage instanceof Map) {
        this.storage.set(key, serialized);
      } else {
        this.storage.setItem(key, serialized);
      }
      this._notifyListeners(key, value);
      return true;
    } catch (e) {
      console.error(`Error writing ${key}:`, e);
      return false;
    }
  }

  remove(key) {
    try {
      if (this.storage instanceof Map) {
        this.storage.delete(key);
      } else {
        this.storage.removeItem(key);
      }
      this._notifyListeners(key, null);
      return true;
    } catch (e) {
      console.error(`Error removing ${key}:`, e);
      return false;
    }
  }

  clear() {
    try {
      if (this.storage instanceof Map) {
        this.storage.clear();
      } else {
        this.storage.clear();
      }
      this._initDefaults();
      return true;
    } catch (e) {
      console.error('Error clearing storage:', e);
      return false;
    }
  }

  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key).add(callback);
    return () => this.unsubscribe(key, callback);
  }

  unsubscribe(key, callback) {
    if (this.listeners.has(key)) {
      this.listeners.get(key).delete(callback);
    }
  }

  _notifyListeners(key, value) {
    if (this.listeners.has(key)) {
      for (const callback of this.listeners.get(key)) {
        try {
          callback(value, key);
        } catch (e) {
          console.error('Listener error:', e);
        }
      }
    }
  }

  getBestScore() {
    return this.get(GAME_CONFIG.storage.keys.bestScore, 0);
  }

  setBestScore(score) {
    const current = this.getBestScore();
    if (score > current) {
      return this.set(GAME_CONFIG.storage.keys.bestScore, score);
    }
    return false;
  }

  getTotalCoins() {
    return this.get(GAME_CONFIG.storage.keys.totalCoins, 0);
  }

  addCoins(amount) {
    const current = this.getTotalCoins();
    const newTotal = current + amount;
    this.set(GAME_CONFIG.storage.keys.totalCoins, newTotal);
    return newTotal;
  }

  spendCoins(amount) {
    const current = this.getTotalCoins();
    if (current >= amount) {
      const newTotal = current - amount;
      this.set(GAME_CONFIG.storage.keys.totalCoins, newTotal);
      return { success: true, newTotal };
    }
    return { success: false, current };
  }

  getUnlockedBirds() {
    const defaultBirds = GAME_CONFIG.storage?.defaultUnlockedBirds || ['classic'];
    const birds = this.get(GAME_CONFIG.storage?.keys?.unlockedBirds, defaultBirds);
    if (Array.isArray(birds) && birds.length > 0) {
      if (!birds.includes('classic')) birds.unshift('classic');
      return birds;
    }
    return [...defaultBirds];
  }

  unlockBird(birdId) {
    const unlocked = this.getUnlockedBirds();
    if (!unlocked.includes(birdId)) {
      unlocked.push(birdId);
      this.set(GAME_CONFIG.storage.keys.unlockedBirds, unlocked);
      return true;
    }
    return false;
  }

  isBirdUnlocked(birdId) {
    return this.getUnlockedBirds().includes(birdId);
  }

  getUnlockedWorlds() {
    const defaultWorlds = GAME_CONFIG.storage?.defaultUnlockedWorlds || ['morning'];
    const worlds = this.get(GAME_CONFIG.storage?.keys?.unlockedWorlds, defaultWorlds);
    if (Array.isArray(worlds) && worlds.length > 0) {
      if (!worlds.includes('morning')) worlds.unshift('morning');
      return worlds;
    }
    return [...defaultWorlds];
  }

  unlockWorld(worldId) {
    const unlocked = this.getUnlockedWorlds();
    if (!unlocked.includes(worldId)) {
      unlocked.push(worldId);
      this.set(GAME_CONFIG.storage.keys.unlockedWorlds, unlocked);
      return true;
    }
    return false;
  }

  isWorldUnlocked(worldId) {
    return this.getUnlockedWorlds().includes(worldId);
  }

  getSelectedBird() {
    return this.get(GAME_CONFIG.storage.keys.selectedBird, GAME_CONFIG.storage.defaultSelectedBird);
  }

  setSelectedBird(birdId) {
    if (this.isBirdUnlocked(birdId)) {
      return this.set(GAME_CONFIG.storage.keys.selectedBird, birdId);
    }
    return false;
  }

  getSelectedWorld() {
    return this.get(GAME_CONFIG.storage.keys.selectedWorld, GAME_CONFIG.storage.defaultSelectedWorld);
  }

  setSelectedWorld(worldId) {
    if (this.isWorldUnlocked(worldId)) {
      return this.set(GAME_CONFIG.storage.keys.selectedWorld, worldId);
    }
    return false;
  }

  getSoundEnabled() {
    return this.get(GAME_CONFIG.storage.keys.soundEnabled, GAME_CONFIG.storage.defaultSoundEnabled);
  }

  setSoundEnabled(enabled) {
    return this.set(GAME_CONFIG.storage.keys.soundEnabled, enabled);
  }

  getMusicEnabled() {
    return this.get(GAME_CONFIG.storage.keys.musicEnabled, GAME_CONFIG.storage.defaultMusicEnabled);
  }

  setMusicEnabled(enabled) {
    return this.set(GAME_CONFIG.storage.keys.musicEnabled, enabled);
  }

  getMasterVolume() {
    return this.get(GAME_CONFIG.storage.keys.masterVolume, GAME_CONFIG.storage.defaultMasterVolume);
  }

  setMasterVolume(volume) {
    return this.set(GAME_CONFIG.storage.keys.masterVolume, Math.max(0, Math.min(1, volume)));
  }

  getMusicVolume() {
    const fallback = GAME_CONFIG.storage.defaultMusicVolume ?? GAME_CONFIG.audio.musicVolume ?? 0.35;
    const v = Number(this.get(GAME_CONFIG.storage.keys.musicVolume, fallback));
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : fallback;
  }

  setMusicVolume(volume) {
    return this.set(GAME_CONFIG.storage.keys.musicVolume, Math.max(0, Math.min(1, volume)));
  }

  getSfxVolume() {
    const fallback = GAME_CONFIG.storage.defaultSfxVolume ?? GAME_CONFIG.audio.sfxVolume ?? 0.6;
    const v = Number(this.get(GAME_CONFIG.storage.keys.sfxVolume, fallback));
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : fallback;
  }

  setSfxVolume(volume) {
    return this.set(GAME_CONFIG.storage.keys.sfxVolume, Math.max(0, Math.min(1, volume)));
  }

  exportData() {
    const data = {};
    for (const key of Object.values(GAME_CONFIG.storage.keys)) {
      data[key] = this.get(key);
    }
    return data;
  }

  importData(data) {
    for (const [key, value] of Object.entries(data)) {
      this.set(key, value);
    }
  }
}

export const persistence = new PersistenceManager();