import { GAME_CONFIG } from '../config/gameConfig.js';

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLocalDayDiff(fromKey, toKey) {
  if (typeof fromKey !== 'string' || typeof toKey !== 'string') return null;
  const p1 = fromKey.split('-').map(Number);
  const p2 = toKey.split('-').map(Number);
  if (p1.length !== 3 || p2.length !== 3) return null;
  if (p1.some((n) => !Number.isFinite(n)) || p2.some((n) => !Number.isFinite(n))) return null;
  const t1 = Date.UTC(p1[0], p1[1] - 1, p1[2]);
  const t2 = Date.UTC(p2[0], p2[1] - 1, p2[2]);
  return Math.round((t2 - t1) / 86400000);
}

export function getMsUntilLocalMidnight(now = new Date()) {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

// Seeded hash for deterministic daily mission picks per local calendar day
function seedInt(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickDailyMissionIds(dateKey, pool, count) {
  const ranked = pool
    .map((mission) => ({
      mission,
      weight: seedInt(`${dateKey}|${mission.id}`),
    }))
    .sort((a, b) => a.weight - b.weight);

  const selected = [];
  const usedTypes = new Set();
  for (const { mission } of ranked) {
    if (selected.length >= count) break;
    if (!usedTypes.has(mission.type)) {
      selected.push(mission.id);
      usedTypes.add(mission.type);
    }
  }
  // Fallback if pool has fewer unique types than count
  for (const { mission } of ranked) {
    if (selected.length >= count) break;
    if (!selected.includes(mission.id)) {
      selected.push(mission.id);
    }
  }
  return selected;
}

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
      this._notifyListeners(GAME_CONFIG.storage.keys.dailyStreak, null);
      this._notifyListeners(GAME_CONFIG.storage.keys.dailyMissions, null);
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

  // ===== Daily Rewards + 7-Day Streak =====

  getDailyStreakState(now = new Date()) {
    const rewards = GAME_CONFIG.dailyRewards?.streakCoins || [50, 75, 100, 150, 200, 300, 1000];
    const totalDays = rewards.length;
    const todayKey = getLocalDateKey(now);
    const saved = this.get(GAME_CONFIG.storage.keys.dailyStreak, null);

    let lastStreakDay = Number(saved?.streakDay) || 0;
    const lastClaimDate = typeof saved?.lastClaimDate === 'string' ? saved.lastClaimDate : null;
    if (lastStreakDay < 0 || lastStreakDay > totalDays) lastStreakDay = 0;

    const diff = lastClaimDate ? getLocalDayDiff(lastClaimDate, todayKey) : null;

    let claimedToday = false;
    let activeDay = 1;
    let currentStreak = 0;
    let missedReset = false;

    if (!lastClaimDate || lastStreakDay === 0 || diff === null) {
      activeDay = 1;
      currentStreak = 0;
    } else if (diff === 0) {
      claimedToday = true;
      activeDay = lastStreakDay;
      currentStreak = lastStreakDay;
    } else if (diff < 0) {
      // System clock moved backwards: block double claim without wiping earned progress
      claimedToday = true;
      activeDay = lastStreakDay;
      currentStreak = lastStreakDay;
    } else if (diff === 1) {
      if (lastStreakDay >= totalDays) {
        // Completed Day 7 yesterday -> restart at Day 1
        activeDay = 1;
        currentStreak = 0;
      } else {
        activeDay = lastStreakDay + 1;
        currentStreak = lastStreakDay;
      }
    } else {
      // Missed one or more calendar days -> reset to Day 1
      activeDay = 1;
      currentStreak = 0;
      missedReset = true;
    }

    const days = rewards.map((coins, idx) => {
      const day = idx + 1;
      let status = 'locked';
      if (claimedToday) {
        status = day <= activeDay ? 'claimed' : 'locked';
      } else if (day < activeDay) {
        status = 'claimed';
      } else if (day === activeDay) {
        status = 'today';
      }
      return { day, coins, status };
    });

    return {
      todayKey,
      activeDay,
      currentStreak,
      claimedToday,
      canClaim: !claimedToday,
      todayReward: rewards[activeDay - 1] || rewards[0],
      missedReset,
      lastClaimDate,
      days,
    };
  }

  claimDailyReward(now = new Date()) {
    const state = this.getDailyStreakState(now);
    if (!state.canClaim) {
      return { success: false, reason: 'already_claimed', state };
    }

    const nextSaved = {
      streakDay: state.activeDay,
      lastClaimDate: state.todayKey,
    };
    this.set(GAME_CONFIG.storage.keys.dailyStreak, nextSaved);
    const newTotalCoins = this.addCoins(state.todayReward);
    return {
      success: true,
      day: state.activeDay,
      reward: state.todayReward,
      newTotalCoins,
      state: this.getDailyStreakState(now),
    };
  }

  // ===== Daily Missions (3 per local calendar day) + Bonus Chest =====

  _ensureDailyMissionsData(now = new Date(), persistIfNew = true) {
    const cfg = GAME_CONFIG.dailyRewards;
    const pool = cfg?.missionPool || [];
    const count = cfg?.missionsPerDay || 3;
    const todayKey = getLocalDateKey(now);
    const key = GAME_CONFIG.storage.keys.dailyMissions;
    const saved = this.get(key, null);

    const poolMap = new Map(pool.map((m) => [m.id, m]));
    const isValidSaved =
      saved &&
      saved.date === todayKey &&
      Array.isArray(saved.missions) &&
      saved.missions.length === count &&
      saved.missions.every((m) => m && typeof m.id === 'string' && poolMap.has(m.id));

    if (isValidSaved) {
      return saved;
    }

    const pickedIds = pickDailyMissionIds(todayKey, pool, count);
    const fresh = {
      date: todayKey,
      missions: pickedIds.map((id) => ({
        id,
        progress: 0,
        claimed: false,
      })),
      bonusClaimed: false,
    };
    if (persistIfNew) {
      this.set(key, fresh);
    }
    return fresh;
  }

  getDailyMissionsState(now = new Date(), persistIfNew = true) {
    const cfg = GAME_CONFIG.dailyRewards;
    const pool = cfg?.missionPool || [];
    const poolMap = new Map(pool.map((m) => [m.id, m]));
    const data = this._ensureDailyMissionsData(now, persistIfNew);

    const missions = data.missions.map((entry) => {
      const def = poolMap.get(entry.id);
      const target = def?.target || 1;
      const progress = Math.min(target, Math.max(0, Number(entry.progress) || 0));
      const completed = progress >= target;
      const claimed = Boolean(entry.claimed);
      return {
        id: entry.id,
        title: def?.title || entry.id,
        subtitle: def?.subtitle || '',
        type: def?.type || 'pipes',
        icon: def?.icon || 'trophy',
        target,
        reward: def?.reward || 50,
        progress,
        completed,
        claimed,
        canClaim: completed && !claimed,
      };
    });

    const claimedCount = missions.filter((m) => m.claimed).length;
    const allClaimed = missions.length > 0 && claimedCount === missions.length;
    const bonusClaimed = Boolean(data.bonusClaimed);
    const bonusReward = cfg?.bonusChestReward || 250;

    return {
      date: data.date,
      missions,
      claimedCount,
      totalCount: missions.length,
      allClaimed,
      bonusReward,
      bonusClaimed,
      canClaimBonus: allClaimed && !bonusClaimed,
    };
  }

  recordGameplayProgress(
    { pipes = 0, coins = 0, runScore = 0, gamesPlayed = 0, mysteryBoxes = 0 } = {},
    now = new Date(),
  ) {
    const cfg = GAME_CONFIG.dailyRewards;
    const poolMap = new Map((cfg?.missionPool || []).map((m) => [m.id, m]));
    const data = this._ensureDailyMissionsData(now, true);
    let changed = false;

    const updatedMissions = data.missions.map((entry) => {
      const def = poolMap.get(entry.id);
      if (!def || entry.claimed) return entry;

      let nextProgress = Number(entry.progress) || 0;
      switch (def.type) {
        case 'pipes':
          if (pipes > 0) nextProgress += pipes;
          break;
        case 'coins':
          if (coins > 0) nextProgress += coins;
          break;
        case 'single_score':
          if (runScore > nextProgress) nextProgress = runScore;
          break;
        case 'games':
          if (gamesPlayed > 0) nextProgress += gamesPlayed;
          break;
        case 'mystery_box':
          if (mysteryBoxes > 0) nextProgress += mysteryBoxes;
          break;
        default:
          break;
      }

      nextProgress = Math.min(def.target, Math.max(0, nextProgress));
      if (nextProgress !== entry.progress) {
        changed = true;
        return { ...entry, progress: nextProgress };
      }
      return entry;
    });

    if (changed) {
      this.set(GAME_CONFIG.storage.keys.dailyMissions, {
        ...data,
        missions: updatedMissions,
      });
    }

    return changed;
  }

  claimMissionReward(missionId, now = new Date()) {
    const state = this.getDailyMissionsState(now);
    const targetMission = state.missions.find((m) => m.id === missionId);
    if (!targetMission || !targetMission.canClaim) {
      return { success: false, reason: 'not_claimable', state };
    }

    const data = this._ensureDailyMissionsData(now, true);
    const updatedMissions = data.missions.map((entry) =>
      entry.id === missionId ? { ...entry, claimed: true } : entry,
    );

    this.set(GAME_CONFIG.storage.keys.dailyMissions, {
      ...data,
      missions: updatedMissions,
    });
    const newTotalCoins = this.addCoins(targetMission.reward);
    return {
      success: true,
      missionId,
      reward: targetMission.reward,
      newTotalCoins,
      state: this.getDailyMissionsState(now),
    };
  }

  claimDailyBonusChest(now = new Date()) {
    const state = this.getDailyMissionsState(now);
    if (!state.canClaimBonus) {
      return { success: false, reason: 'not_claimable', state };
    }

    const data = this._ensureDailyMissionsData(now, true);
    this.set(GAME_CONFIG.storage.keys.dailyMissions, {
      ...data,
      bonusClaimed: true,
    });
    const newTotalCoins = this.addCoins(state.bonusReward);
    return {
      success: true,
      reward: state.bonusReward,
      newTotalCoins,
      state: this.getDailyMissionsState(now),
    };
  }

  hasClaimableDailyRewards(now = new Date()) {
    const streak = this.getDailyStreakState(now);
    if (streak.canClaim) return true;
    const missions = this.getDailyMissionsState(now, false);
    if (missions.canClaimBonus) return true;
    return missions.missions.some((m) => m.canClaim);
  }

  resetDailyProgress() {
    this.remove(GAME_CONFIG.storage.keys.dailyStreak);
    this.remove(GAME_CONFIG.storage.keys.dailyMissions);
  }
}

export const persistence = new PersistenceManager();