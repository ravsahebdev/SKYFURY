import { useCallback, useEffect, useRef, useState } from "react";
import {
  getLocalDateKey,
  getMsUntilLocalMidnight,
  persistence,
} from "../../store/persistence.js";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";
import { Icon } from "../ui/Icon.jsx";

const COIN_IMG_SRC = "/assets/images/coins/coin.png";
const CHEST_IMG_SRC = "/assets/images/coins/skyfury_bird_coin_treasure_chest.png";
const SPARK_OFFSETS = ["-42px", "-20px", "-4px", "14px", "32px", "48px"];

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function getMissionIconTone(mission) {
  if (mission.claimed) return "text-dark-tertiary";
  if (mission.type === "coins" || mission.type === "single_score" || mission.type === "mystery_box") {
    return "text-gold-core";
  }
  return "text-cyan-core";
}

export function DailyRewardsScreen({ totalCoins, onBack, onPlay }) {
  const [streakState, setStreakState] = useState(() =>
    persistence.getDailyStreakState(),
  );
  const [missionsState, setMissionsState] = useState(() =>
    persistence.getDailyMissionsState(),
  );
  const [msLeft, setMsLeft] = useState(() => getMsUntilLocalMidnight());
  const [claimBurst, setClaimBurst] = useState(null);
  const [coinPopKey, setCoinPopKey] = useState(0);
  const burstTimerRef = useRef(null);
  const dayKeyRef = useRef(getLocalDateKey());

  const syncState = useCallback(() => {
    const now = new Date();
    dayKeyRef.current = getLocalDateKey(now);
    setStreakState(persistence.getDailyStreakState(now));
    setMissionsState(persistence.getDailyMissionsState(now));
    setMsLeft(getMsUntilLocalMidnight(now));
  }, []);

  // Subscribe to storage updates (e.g. reset progress or external updates)
  useEffect(() => {
    const { dailyStreak, dailyMissions } = GAME_CONFIG.storage.keys;
    const unsubStreak = persistence.subscribe(dailyStreak, () => {
      setStreakState(persistence.getDailyStreakState());
    });
    const unsubMissions = persistence.subscribe(dailyMissions, () => {
      setMissionsState(persistence.getDailyMissionsState());
    });
    return () => {
      unsubStreak?.();
      unsubMissions?.();
    };
  }, []);

  // Live local-midnight countdown + automatic midnight rollover
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const nextKey = getLocalDateKey(now);
      if (nextKey !== dayKeyRef.current) {
        syncState();
      } else {
        setMsLeft(getMsUntilLocalMidnight(now));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [syncState]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, []);

  const triggerClaimFeedback = useCallback((amount, label) => {
    audioManager.playPurchase();
    setCoinPopKey((k) => k + 1);
    const id = Date.now();
    setClaimBurst({ id, amount, label });
    if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    burstTimerRef.current = setTimeout(() => {
      setClaimBurst((curr) => (curr?.id === id ? null : curr));
    }, 1250);
  }, []);

  const handleBack = useCallback(() => {
    audioManager.playButtonClick();
    onBack?.();
  }, [onBack]);

  const handlePlayMission = useCallback(() => {
    audioManager.playButtonClick();
    onPlay?.();
  }, [onPlay]);

  const handleClaimDaily = useCallback(() => {
    audioManager.playButtonClick();
    const result = persistence.claimDailyReward();
    if (result.success) {
      setStreakState(result.state);
      triggerClaimFeedback(result.reward, `Day ${result.day} Reward`);
    }
  }, [triggerClaimFeedback]);

  const handleClaimMission = useCallback(
    (missionId, title) => {
      audioManager.playButtonClick();
      const result = persistence.claimMissionReward(missionId);
      if (result.success) {
        setMissionsState(result.state);
        triggerClaimFeedback(result.reward, title);
      }
    },
    [triggerClaimFeedback],
  );

  const handleClaimBonusChest = useCallback(() => {
    audioManager.playButtonClick();
    const result = persistence.claimDailyBonusChest();
    if (result.success) {
      setMissionsState(result.state);
      triggerClaimFeedback(result.reward, "Bonus Chest");
    }
  }, [triggerClaimFeedback]);

  const countdownLabel = formatCountdown(msLeft);
  const chestPct = missionsState.totalCount > 0
    ? Math.round((missionsState.claimedCount / missionsState.totalCount) * 100)
    : 0;

  return (
    <div className="sf-scroll relative h-dvh w-full bg-linear-to-b from-dark-surface via-dark-surface-container-low to-dark-surface-container-lowest">
      {/* TOP BAR */}
      <button
        type="button"
        aria-label="Back"
        onClick={handleBack}
        className="dr-neo-btn absolute left-3 top-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full"
      >
        <Icon name="arrow_back_ios_new" className="h-5 w-5" />
      </button>

      <div key={coinPopKey} className={coinPopKey > 0 ? "dr-coin-pill-pop" : ""}>
        <CoinPill coins={totalCoins} />
      </div>

      {/* CLAIM COIN BURST OVERLAY */}
      {claimBurst && (
        <div
          key={claimBurst.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-16 z-30 flex flex-col items-center"
        >
          <div className="relative h-0 w-0">
            {SPARK_OFFSETS.map((tx, idx) => (
              <img
                key={idx}
                src={COIN_IMG_SRC}
                alt=""
                draggable="false"
                style={{
                  "--tx": tx,
                  animationDelay: `${idx * 45}ms`,
                }}
                className="dr-coin-spark absolute -left-2.5 top-2 h-5 w-5 object-contain"
              />
            ))}
          </div>
          <div className="dr-toast-rise absolute left-1/2 top-0 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-gold-core/60 bg-dark-surface-container-lowest/95 px-4 py-1.5 backdrop-blur-md">
            <img
              src={COIN_IMG_SRC}
              alt=""
              draggable="false"
              className="h-5 w-5 object-contain"
            />
            <span className="font-spacemono text-mono-md tabular-nums text-gold-core">
              +{claimBurst.amount}
            </span>
            <span className="font-grotesk text-label-sm uppercase text-dark-on-surface">
              {claimBurst.label}
            </span>
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-md select-none flex-col gap-5 px-4 pb-8 pt-[72px]">
        <h1 className="sr-only">Daily Rewards</h1>

        <main className="flex flex-col gap-5">
          {/* SECTION 1: 7-DAY STREAK */}
          <section
            aria-label="Daily reward streak"
            className="sf-rise dr-card flex flex-col gap-4 rounded-[24px] p-4"
            style={{ animationDelay: "60ms" }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="dr-well flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gold-core">
                  <Icon name="local_fire_department" fill className="h-6 w-6" />
                </span>
                <div className="flex flex-col">
                  <h2 className="font-grotesk text-title-md uppercase tracking-wide text-dark-on-surface">
                    7-Day Streak
                  </h2>
                  <p className="font-ubuntu text-body-sm text-dark-on-surface-variant">
                    {streakState.claimedToday
                      ? "Come back tomorrow to keep your streak"
                      : streakState.missedReset
                        ? "Streak reset — start fresh on Day 1"
                        : `Day ${streakState.activeDay} reward is ready`}
                  </p>
                </div>
              </div>

              <span className="dr-well inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-spacemono text-body-sm tabular-nums text-dark-primary">
                <Icon
                  name="local_fire_department"
                  fill
                  className="h-4 w-4 text-gold-core"
                />
                {streakState.currentStreak}/7
              </span>
            </div>

            {/* 7-day grid: Days 1-4 row 1, Days 5-6 + wide Day 7 treasure chest row 2 */}
            <div
              role="list"
              aria-label="7 day reward calendar"
              className="grid grid-cols-4 gap-2 pt-1.5"
            >
              {streakState.days.map(({ day, coins, status }) => {
                const isDay7 = day === 7;
                const isToday = status === "today";
                const isClaimed = status === "claimed";
                const isLocked = status === "locked";
                const isMilestone = day === 3 || day === 5;

                const tileStyleClass = isToday
                  ? "dr-day-today"
                  : isClaimed
                    ? "dr-day-claimed"
                    : isDay7
                      ? "dr-day-locked dr-day-jackpot"
                      : "dr-day-locked";

                const day1To6Inner = (
                  <>
                    {isToday && (
                      <span className="pointer-events-none absolute -top-2.5 right-1.5 rounded-full bg-gold-core px-2 py-0.5 font-grotesk text-[9px] font-bold uppercase leading-none tracking-wider text-dark-on-primary-container">
                        NOW
                      </span>
                    )}

                    <div className="flex w-full items-center justify-between gap-0.5">
                      <span
                        className={`whitespace-nowrap font-grotesk text-[11px] font-bold uppercase tracking-tight ${
                          isToday
                            ? "text-dark-on-surface"
                            : isClaimed
                              ? "text-dark-tertiary"
                              : "text-dark-on-surface-variant"
                        }`}
                      >
                        DAY {day}
                      </span>

                      {isClaimed && (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-core/20 text-dark-tertiary">
                          <Icon name="check" className="h-3 w-3" />
                        </span>
                      )}
                      {isLocked && day === 3 && (
                        <Icon
                          name="card_giftcard"
                          fill
                          className="h-3.5 w-3.5 shrink-0 text-cyan-core"
                        />
                      )}
                      {isLocked && day === 5 && (
                        <Icon
                          name="bolt"
                          fill
                          className="h-3.5 w-3.5 shrink-0 text-gold-core"
                        />
                      )}
                      {isLocked && !isMilestone && (
                        <Icon
                          name="lock"
                          className="h-3.5 w-3.5 shrink-0 text-dark-outline"
                        />
                      )}
                    </div>

                    <div className="dr-coin-well my-1 flex h-10 w-10 items-center justify-center rounded-full p-1.5">
                      <img
                        src={COIN_IMG_SRC}
                        alt=""
                        draggable="false"
                        className={`h-full w-full object-contain ${
                          isLocked && !isMilestone
                            ? "opacity-55 grayscale"
                            : isLocked && isMilestone
                              ? "opacity-80"
                              : ""
                        }`}
                      />
                    </div>

                    <span
                      className={`font-spacemono text-mono-md tabular-nums ${
                        isToday
                          ? "text-dark-primary"
                          : isClaimed
                            ? "text-dark-tertiary"
                            : "text-dark-on-surface"
                      }`}
                    >
                      {isToday ? `+${coins}` : coins}
                    </span>
                  </>
                );

                const day7Inner = (
                  <>
                    {isToday && (
                      <span className="pointer-events-none absolute -top-2.5 right-3 rounded-full bg-gold-core px-2.5 py-0.5 font-grotesk text-[9px] font-bold uppercase leading-none tracking-wider text-dark-on-primary-container">
                        NOW
                      </span>
                    )}

                    <div className="flex min-w-0 flex-col items-start justify-center gap-0.5 text-left">
                      <div className="flex items-center gap-1">
                        <span className="whitespace-nowrap font-grotesk text-[11px] font-bold uppercase tracking-wide text-gold-core">
                          DAY 7 ★
                        </span>
                        {isClaimed && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-core/20 text-dark-tertiary">
                            <Icon name="check" className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-spacemono text-title-lg tabular-nums min-[400px]:text-headline-md ${
                          isClaimed
                            ? "text-dark-tertiary"
                            : "text-dark-on-surface"
                        }`}
                      >
                        {coins.toLocaleString()}
                      </span>
                      <span className="whitespace-nowrap font-grotesk text-[9px] font-bold uppercase tracking-wider text-gold-core min-[400px]:text-[10px]">
                        {isClaimed
                          ? "CLAIMED"
                          : isToday
                            ? "GRAND PRIZE"
                            : "MEGA BONUS"}
                      </span>
                    </div>

                    <div className="dr-well flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl p-1 min-[400px]:h-16 min-[400px]:w-16 min-[400px]:p-1.5">
                      <img
                        src={CHEST_IMG_SRC}
                        alt="Treasure Chest"
                        draggable="false"
                        className={`h-full w-full object-contain ${
                          isLocked ? "opacity-90" : ""
                        }`}
                      />
                    </div>
                  </>
                );

                const tileLayoutClass = isDay7
                  ? "relative flex h-full w-full items-center justify-between gap-2 rounded-[18px] px-2.5 py-2.5 min-[400px]:px-3"
                  : "relative flex h-full w-full flex-col items-center justify-between gap-0.5 rounded-[18px] px-2 py-2.5 text-center";

                return (
                  <div
                    key={day}
                    role="listitem"
                    className={isDay7 ? "col-span-2" : ""}
                  >
                    {isToday ? (
                      <button
                        type="button"
                        onClick={handleClaimDaily}
                        aria-label={`Claim Day ${day} reward of ${coins} coins`}
                        className={`dr-neo-btn ${tileStyleClass} ${tileLayoutClass}`}
                      >
                        {isDay7 ? day7Inner : day1To6Inner}
                      </button>
                    ) : (
                      <div className={`${tileStyleClass} ${tileLayoutClass}`}>
                        {isDay7 ? day7Inner : day1To6Inner}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Primary Pill Neumorphic Claim Button */}
            <button
              type="button"
              disabled={!streakState.canClaim}
              onClick={handleClaimDaily}
              className={`dr-neo-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 font-grotesk text-title-md uppercase tracking-wider ${
                streakState.canClaim
                  ? "dr-neo-btn--gold"
                  : "dr-neo-btn--claimed"
              }`}
            >
              {streakState.canClaim ? (
                <>
                  <Icon name="card_giftcard" fill className="h-5 w-5" />
                  <span>
                    CLAIM DAY {streakState.activeDay} (+{streakState.todayReward}
                    )
                  </span>
                </>
              ) : (
                <>
                  <Icon name="check" className="h-5 w-5" />
                  <span>CLAIMED TODAY</span>
                </>
              )}
            </button>
          </section>

          {/* SECTION 2: DAILY MISSIONS (Bonus Chest at top + 3 Mission Cards below) */}
          <section
            aria-label="Daily missions"
            className="sf-rise dr-card flex flex-col gap-3.5 rounded-[24px] p-4"
            style={{ animationDelay: "120ms" }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="dr-well flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-cyan-core">
                  <Icon name="task_alt" fill className="h-5 w-5" />
                </span>
                <div className="flex min-w-0 flex-col">
                  <h2 className="font-grotesk text-title-md uppercase tracking-wide text-dark-on-surface">
                    Daily Missions
                  </h2>
                  <p className="font-ubuntu text-body-sm leading-snug text-dark-on-surface-variant">
                    Complete flights to unlock chest
                  </p>
                </div>
              </div>

              <div
                aria-label={`Missions reset in ${countdownLabel}`}
                className="dr-well inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-cyan-core"
              >
                <Icon name="schedule" className="h-3.5 w-3.5" />
                <span className="font-spacemono text-[11px] font-bold tabular-nums text-dark-on-surface">
                  {countdownLabel}
                </span>
              </div>
            </div>

            {/* BONUS CHEST BANNER (with treasure chest image + golden progress bar) */}
            <div
              className={`rounded-[20px] p-3.5 ${
                missionsState.canClaimBonus
                  ? "dr-day-today"
                  : missionsState.bonusClaimed
                    ? "dr-day-claimed"
                    : "dr-chest-card"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="dr-well flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl p-1.5">
                  <img
                    src={CHEST_IMG_SRC}
                    alt="Bonus Treasure Chest"
                    draggable="false"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-grotesk text-title-md text-dark-on-surface">
                      Bonus Chest
                    </h3>
                    {missionsState.canClaimBonus ? (
                      <button
                        type="button"
                        onClick={handleClaimBonusChest}
                        className="dr-neo-btn dr-neo-btn--gold inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full px-3 py-1 font-grotesk text-label-sm uppercase tracking-wider"
                      >
                        <span>OPEN +{missionsState.bonusReward}</span>
                      </button>
                    ) : missionsState.bonusClaimed ? (
                      <button
                        type="button"
                        disabled
                        className="dr-neo-btn dr-neo-btn--claimed inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-grotesk text-label-sm uppercase tracking-wider"
                      >
                        <Icon name="check" className="h-3.5 w-3.5" />
                        <span>OPENED</span>
                      </button>
                    ) : (
                      <span className="font-spacemono text-mono-md tabular-nums text-gold-core">
                        +{missionsState.bonusReward}
                      </span>
                    )}
                  </div>

                  {/* Chest progress bar */}
                  <div
                    role="progressbar"
                    aria-label="Bonus chest progress"
                    aria-valuenow={missionsState.claimedCount}
                    aria-valuemin={0}
                    aria-valuemax={missionsState.totalCount}
                    className="dr-progress-track h-2.5 w-full overflow-hidden rounded-full p-[1.5px]"
                  >
                    <div
                      className={`dr-progress-fill h-full rounded-full ${
                        missionsState.bonusClaimed
                          ? "bg-linear-to-r from-emerald-core to-dark-tertiary"
                          : "bg-linear-to-r from-gold-core to-dark-primary"
                      }`}
                      style={{
                        width: `${Math.max(
                          chestPct,
                          missionsState.claimedCount > 0 ? 12 : 0,
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-ubuntu text-body-sm text-dark-on-surface-variant">
                      {missionsState.bonusClaimed
                        ? "Daily bonus collected!"
                        : missionsState.canClaimBonus
                          ? "All 3 claimed — open your chest!"
                          : "Claim all 3 missions"}
                    </span>
                    <span
                      className={`shrink-0 font-spacemono text-body-sm tabular-nums ${
                        missionsState.bonusClaimed
                          ? "text-dark-tertiary"
                          : "text-gold-core"
                      }`}
                    >
                      {missionsState.claimedCount}/{missionsState.totalCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Mission Cards */}
            <div className="flex flex-col gap-3">
              {missionsState.missions.map((mission) => {
                const pct = Math.round((mission.progress / mission.target) * 100);
                const fillClass =
                  mission.completed || mission.claimed
                    ? "bg-linear-to-r from-emerald-core to-dark-tertiary"
                    : "bg-linear-to-r from-dark-secondary-container via-cyan-core to-dark-secondary";

                return (
                  <article
                    key={mission.id}
                    className={`dr-mission-card flex flex-col gap-3 rounded-[20px] p-3.5 ${
                      mission.canClaim
                        ? "border-gold-core/45"
                        : mission.claimed
                          ? "border-emerald-core/30"
                          : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`dr-well flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${getMissionIconTone(mission)}`}
                        >
                          <Icon name={mission.icon} fill className="h-5 w-5" />
                        </span>

                        <div className="flex min-w-0 flex-col gap-0.5">
                          <h3 className="truncate font-grotesk text-[15px] font-bold leading-tight text-dark-on-surface">
                            {mission.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="font-spacemono text-body-sm tabular-nums text-gold-core">
                              +{mission.reward}
                            </span>
                            <span
                              className={`font-spacemono text-body-sm tabular-nums ${
                                mission.completed || mission.claimed
                                  ? "text-dark-tertiary"
                                  : "text-dark-on-surface-variant"
                              }`}
                            >
                              {mission.progress}/{mission.target}
                            </span>
                          </div>
                        </div>
                      </div>

                      {mission.canClaim ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleClaimMission(mission.id, mission.title)
                          }
                          className="dr-neo-btn dr-neo-btn--gold inline-flex min-h-10 shrink-0 items-center justify-center rounded-full px-3.5 py-2 font-grotesk text-label-sm uppercase tracking-wider"
                        >
                          CLAIM
                        </button>
                      ) : mission.claimed ? (
                        <button
                          type="button"
                          disabled
                          className="dr-neo-btn dr-neo-btn--claimed inline-flex min-h-10 shrink-0 items-center justify-center gap-1 rounded-full px-3 py-2 font-grotesk text-label-sm uppercase tracking-wider"
                        >
                          <Icon name="check" className="h-4 w-4" />
                          <span>DONE</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handlePlayMission}
                          className="dr-neo-btn dr-neo-btn--cyan inline-flex min-h-10 shrink-0 items-center justify-center gap-1 rounded-full px-3 py-2 font-grotesk text-label-sm uppercase tracking-wider"
                        >
                          <Icon name="play_arrow" fill className="h-4 w-4" />
                          <span>PLAY</span>
                        </button>
                      )}
                    </div>

                    {/* Full-width bottom progress bar */}
                    <div
                      role="progressbar"
                      aria-label={mission.title}
                      aria-valuenow={mission.progress}
                      aria-valuemin={0}
                      aria-valuemax={mission.target}
                      className="dr-progress-track h-2 w-full overflow-hidden rounded-full p-[1.5px]"
                    >
                      <div
                        className={`dr-progress-fill h-full rounded-full ${fillClass}`}
                        style={{
                          width: `${Math.max(pct, mission.progress > 0 ? 6 : 0)}%`,
                        }}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
