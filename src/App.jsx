import { useState, useEffect, useCallback, useRef } from 'react';
import { persistence } from './store/persistence.js';
import { audioManager } from './systems/audioManager.js';
import { GAME_CONFIG } from './config/gameConfig.js';

const STORAGE_KEYS = GAME_CONFIG.storage?.keys || {
  bestScore: 'skyfury_best_score',
  totalCoins: 'skyfury_total_coins',
  unlockedBirds: 'skyfury_unlocked_birds',
  unlockedWorlds: 'skyfury_unlocked_worlds',
  selectedBird: 'skyfury_selected_bird',
  selectedWorld: 'skyfury_selected_world',
  soundEnabled: 'skyfury_sound_enabled',
  musicEnabled: 'skyfury_music_enabled',
  masterVolume: 'skyfury_master_volume',
  dailyStreak: 'skyfury_daily_streak',
  dailyMissions: 'skyfury_daily_missions',
};

import { SplashScreen } from './components/screens/SplashScreen.jsx';
import { MainMenu } from './components/screens/MainMenu.jsx';
import { BirdSelect } from './components/screens/BirdSelect.jsx';
import { WorldSelect } from './components/screens/WorldSelect.jsx';
import { GameplayScreen } from './components/screens/GameplayScreen.jsx';
import { PauseMenu } from './components/screens/PauseMenu.jsx';
import { GameOverScreen } from './components/screens/GameOverScreen.jsx';
import { SettingsScreen } from './components/screens/SettingsScreen.jsx';
import { DailyRewardsScreen } from './components/screens/DailyRewardsScreen.jsx';

const SCREENS = {
  SPLASH: 'splash',
  MENU: 'menu',
  BIRD_SELECT: 'bird_select',
  WORLD_SELECT: 'world_select',
  GAMEPLAY: 'gameplay',
  PAUSE: 'pause',
  GAME_OVER: 'game_over',
  SETTINGS: 'settings',
  DAILY_REWARDS: 'daily_rewards',
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState(SCREENS.SPLASH);
  const [selectedBird, setSelectedBird] = useState(() => persistence.getSelectedBird());
  const [selectedWorld, setSelectedWorld] = useState(() => persistence.getSelectedWorld());
  const [totalCoins, setTotalCoins] = useState(() => persistence.getTotalCoins());
  const [bestScore, setBestScore] = useState(() => persistence.getBestScore());
  const [soundEnabled, setSoundEnabled] = useState(() => persistence.getSoundEnabled());
  const [musicEnabled, setMusicEnabled] = useState(() => persistence.getMusicEnabled());
  const [masterVolume, setMasterVolume] = useState(() => persistence.getMasterVolume());
  const [hasClaimableRewards, setHasClaimableRewards] = useState(() =>
    persistence.hasClaimableDailyRewards(),
  );

  const [gameplayData, setGameplayData] = useState({
    score: 0,
    runCoins: 0,
    lives: 1,
    maxLives: 1,
  });

  const previousScreenRef = useRef(SCREENS.MENU);
  // Pause menu ka Restart: GameplayScreen ko naye key se remount = bilkul naya run (pehle jaisa)
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    const unsubBirds = persistence.subscribe(STORAGE_KEYS.unlockedBirds, () => {
      // Force re-render when birds unlock
    });

    const unsubWorlds = persistence.subscribe(STORAGE_KEYS.unlockedWorlds, () => {
      // Force re-render when worlds unlock
    });

    const unsubCoins = persistence.subscribe(STORAGE_KEYS.totalCoins, (value) => {
      setTotalCoins(value ?? 0);
    });

    const unsubBestScore = persistence.subscribe(STORAGE_KEYS.bestScore, (value) => {
      setBestScore(value ?? 0);
    });

    const unsubSelectedBird = persistence.subscribe(STORAGE_KEYS.selectedBird, (value) => {
      if (value) setSelectedBird(value);
    });

    const unsubSelectedWorld = persistence.subscribe(STORAGE_KEYS.selectedWorld, (value) => {
      if (value) setSelectedWorld(value);
    });

    const unsubSound = persistence.subscribe(STORAGE_KEYS.soundEnabled, (value) => {
      setSoundEnabled(value ?? true);
    });

    const unsubMusic = persistence.subscribe(STORAGE_KEYS.musicEnabled, (value) => {
      setMusicEnabled(value ?? true);
    });

    const unsubVolume = persistence.subscribe(STORAGE_KEYS.masterVolume, (value) => {
      setMasterVolume(value ?? 0.7);
    });

    const refreshClaimable = () => {
      setHasClaimableRewards(persistence.hasClaimableDailyRewards());
    };
    const unsubDailyStreak = persistence.subscribe(STORAGE_KEYS.dailyStreak, refreshClaimable);
    const unsubDailyMissions = persistence.subscribe(STORAGE_KEYS.dailyMissions, refreshClaimable);
    const handleVisibility = () => {
      if (!document.hidden) refreshClaimable();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      unsubBirds?.();
      unsubWorlds?.();
      unsubCoins?.();
      unsubBestScore?.();
      unsubSelectedBird?.();
      unsubSelectedWorld?.();
      unsubSound?.();
      unsubMusic?.();
      unsubVolume?.();
      unsubDailyStreak?.();
      unsubDailyMissions?.();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Audio sirf ek baar init hota hai. Toggle / volume badalne par audioManager
  // khud handle karta hai. (Pehle ye effect har change par chal kar music dobara bajata tha.)
  useEffect(() => {
    audioManager.init();
  }, []);

  const navigateTo = useCallback((screen) => {
    if (screen !== SCREENS.SPLASH && screen !== SCREENS.PAUSE && screen !== SCREENS.GAME_OVER) {
      previousScreenRef.current = currentScreen;
    }
    if (screen === SCREENS.MENU) {
      setHasClaimableRewards(persistence.hasClaimableDailyRewards());
    }
    setCurrentScreen(screen);
  }, [currentScreen]);

  const handlePlay = useCallback(() => {
    navigateTo(SCREENS.GAMEPLAY);
  }, [navigateTo]);

  const handleBirdSelect = useCallback(() => {
    navigateTo(SCREENS.BIRD_SELECT);
  }, [navigateTo]);

  const handleWorldSelect = useCallback(() => {
    navigateTo(SCREENS.WORLD_SELECT);
  }, [navigateTo]);

  const handleSettings = useCallback(() => {
    navigateTo(SCREENS.SETTINGS);
  }, [navigateTo]);

  const handleDailyRewards = useCallback(() => {
    navigateTo(SCREENS.DAILY_REWARDS);
  }, [navigateTo]);

  const handleBack = useCallback(() => {
    navigateTo(previousScreenRef.current);
  }, [navigateTo]);

  const handleBirdSelected = useCallback((birdId) => {
    persistence.setSelectedBird(birdId);
    setSelectedBird(birdId);
    navigateTo(SCREENS.MENU);
  }, [navigateTo]);

  const handleWorldSelected = useCallback((worldId) => {
    persistence.setSelectedWorld(worldId);
    setSelectedWorld(worldId);
    navigateTo(SCREENS.MENU);
  }, [navigateTo]);

  const handleResume = useCallback(() => {
    navigateTo(SCREENS.GAMEPLAY);
  }, [navigateTo]);

  const handleRestart = useCallback(() => {
    setGameKey((k) => k + 1);
  }, []);

  const handleHome = useCallback(() => {
    navigateTo(SCREENS.MENU);
  }, [navigateTo]);

  const handleGameOver = useCallback((finalScore, best, runCoins, newTotalCoins) => {
    setGameplayData(prev => ({
      ...prev,
      score: finalScore,
      runCoins,
    }));
    setBestScore(best);
    setTotalCoins(newTotalCoins);
    navigateTo(SCREENS.GAME_OVER);
  }, [navigateTo]);

  const handleRetry = useCallback(() => {
    navigateTo(SCREENS.GAMEPLAY);
  }, [navigateTo]);

  const handleSettingsBack = useCallback(() => {
    navigateTo(SCREENS.MENU);
  }, [navigateTo]);

  const handleResetProgress = useCallback(() => {
    persistence.resetDailyProgress();
    setSelectedBird(GAME_CONFIG.storage.defaultSelectedBird);
    setSelectedWorld(GAME_CONFIG.storage.defaultSelectedWorld);
    setTotalCoins(0);
    setBestScore(0);
    setHasClaimableRewards(persistence.hasClaimableDailyRewards());
    setSoundEnabled(persistence.getSoundEnabled());
    setMusicEnabled(persistence.getMusicEnabled());
    setMasterVolume(persistence.getMasterVolume());
    audioManager.syncFromPersistence();
    navigateTo(SCREENS.MENU);
  }, [navigateTo]);

  const renderScreen = () => {
    switch (currentScreen) {
      case SCREENS.SPLASH:
        return (
          <SplashScreen onComplete={() => navigateTo(SCREENS.MENU)} />
        );

      case SCREENS.MENU:
        return (
          <MainMenu
            onPlay={handlePlay}
            onBirdSelect={handleBirdSelect}
            onWorldSelect={handleWorldSelect}
            onSettings={handleSettings}
            onDailyRewards={handleDailyRewards}
            hasClaimableRewards={hasClaimableRewards}
            selectedBird={selectedBird}
            selectedWorld={selectedWorld}
            totalCoins={totalCoins}
            bestScore={bestScore}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
          />
        );

      case SCREENS.BIRD_SELECT:
        return (
          <BirdSelect
            selectedBird={selectedBird}
            onSelect={handleBirdSelected}
            onBack={handleBack}
            totalCoins={totalCoins}
          />
        );

      case SCREENS.WORLD_SELECT:
        return (
          <WorldSelect
            selectedWorld={selectedWorld}
            onSelect={handleWorldSelected}
            onBack={handleBack}
            totalCoins={totalCoins}
          />
        );

      case SCREENS.GAMEPLAY:
        return (
          <GameplayScreen
            key={gameKey}
            selectedBird={selectedBird}
            selectedWorld={selectedWorld}
            totalCoins={totalCoins}
            bestScore={bestScore}
            onGameOver={handleGameOver}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            onRestart={handleRestart}
            onHome={handleHome}
          />
        );

      case SCREENS.PAUSE:
        return (
          <PauseMenu
            score={gameplayData.score}
            runCoins={gameplayData.runCoins}
            lives={gameplayData.lives}
            maxLives={gameplayData.maxLives}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            onResume={handleResume}
            onRestart={handleRestart}
            onHome={handleHome}
          />
        );

      case SCREENS.GAME_OVER:
        return (
          <GameOverScreen
            finalScore={gameplayData.score}
            bestScore={bestScore}
            runCoins={gameplayData.runCoins}
            totalCoins={totalCoins}
            onRetry={handleRetry}
            onHome={handleHome}
          />
        );

      case SCREENS.SETTINGS:
        return (
          <SettingsScreen
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            masterVolume={masterVolume}
            onBack={handleSettingsBack}
            onResetProgress={handleResetProgress}
          />
        );

      case SCREENS.DAILY_REWARDS:
        return (
          <DailyRewardsScreen
            totalCoins={totalCoins}
            onBack={handleHome}
            onPlay={handlePlay}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full h-dvh relative">
      {renderScreen()}
    </div>
  );
}