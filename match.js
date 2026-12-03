/**
 * match.js — Quiz Match (Short Cricket Match Engine + AI + UI)
 *
 * Architecture:
 *  1. MATCH_CONFIG (single tuning object with feature toggles)
 *  2. Pure Game-State Module (ZERO DOM code — unit-testable via runMatchSelfChecks())
 *  3. Commentary Variations (6+ original lines per outcome)
 *  4. Vs Computer AI (adaptive category, situational shot, Powerplay & Free Hit)
 *  5. QuizMatchUI (reuses #questionModal, ChallengeRegistry, playSound, showToast)
 *  6. LocalStorage Stats & Self-Checks
 *
 * KNOWN LIMITATION:
 * Answers are checked client-side via ChallengeRegistry / QUESTION_BANK.
 * Answer checking remains isolated in one function per challenge type.
 */

'use strict';

/* ═══════════════════════════════════════════════════════════════
   1. MATCH_CONFIG — Single Source of Truth for Balance Tuning
═══════════════════════════════════════════════════════════════ */

const MATCH_CONFIG = {
  oversOptions:        [2, 5],
  defaultOvers:        2,
  ballsPerOver:        6,
  wicketsPerSide:      3,
  drsLimit:            1,
  questionSeconds:     15,
  superOverOvers:      1,
  superOverWickets:    1,

  /* Powerplay mechanic */
  powerplayEnabled:    true,
  powerplayMultiplier: 2,
  powerplayWicketCost: 2,
  powerplayPerInnings: 1,

  /* Momentum Free Hit mechanic */
  streakFreeHitEnabled: true,
  streakLength:         3,

  shots: {
    defend: { label: 'Defend', runs: 1, outOnWrong: false, difficulty: 'easy',   risk: 'Safe on miss', reward: '+1 run'  },
    drive:  { label: 'Drive',  runs: 4, outOnWrong: true,  difficulty: 'medium', risk: 'OUT on miss',  reward: '+4 runs' },
    slog:   { label: 'Slog',   runs: 6, outOnWrong: true,  difficulty: 'hard',   risk: 'OUT on miss',  reward: '+6 runs' }
  },

  googly: {
    enabled: true,
    limitPerInnings: 1,
    clueBonusRuns: { 1: 6, 2: 6, 3: 4, 4: 2, 5: 1 }
  },

  aiProbabilities: {
    easy:   { defend: 0.85, drive: 0.60, slog: 0.40 },
    medium: { defend: 0.80, drive: 0.55, slog: 0.35 },
    hard:   { defend: 0.75, drive: 0.50, slog: 0.30 },
    all:    { defend: 0.80, drive: 0.55, slog: 0.35 }
  }
};

/* ═══════════════════════════════════════════════════════════════
   2. PURE GAME-STATE ENGINE (NO DOM)
═══════════════════════════════════════════════════════════════ */

function createInningsRecord(battingTeam, bowlingTeam, maxOvers, maxWickets) {
  return {
    battingTeam,
    bowlingTeam,
    maxOvers,
    maxWickets,
    runs: 0,
    wickets: 0,           // wickets lost
    balls: 0,
    fours: 0,
    sixes: 0,
    qAsked: 0,
    qCorrect: 0,
    drsLeft: MATCH_CONFIG.drsLimit,
    googlyLeft: MATCH_CONFIG.googly.enabled ? MATCH_CONFIG.googly.limitPerInnings : 0,

    /* Powerplay state */
    powerplayLeft:       MATCH_CONFIG.powerplayEnabled ? MATCH_CONFIG.powerplayPerInnings : 0,
    powerplayUsed:       false,
    powerplayActiveOver: -1, // 0-based over index when active
    powerplayRuns:       0,

    /* Momentum Free Hit state */
    streak:        0,
    freeHitActive: false,

    thisOver: [], // { sym: 'dot'|'1'|'4'|'6'|'W', pp: boolean, fh: boolean }
    ballLog:  []
  };
}

function createMatchState({
  overs = MATCH_CONFIG.defaultOvers,
  difficulty = 'easy',
  mode = 'two-player',
  teamA = 'Team A',
  teamB = 'Team B'
} = {}) {
  return {
    mode,
    difficulty,
    overs,
    teams: { A: teamA || 'Team A', B: teamB || (mode === 'vs-computer' ? 'CPU' : 'Team B') },
    tossWinner: null,
    innings1Bat: 'A',
    innings1Bowl: 'B',
    inningsNumber: 1,       // 1 | 2 | 3 (SO1) | 4 (SO2)
    isSuperOver: false,
    target: null,
    phase: 'toss',
    pickedCategory: null,
    pickedShot: null,
    isGoogly: false,
    isDRSRetry: false,
    pendingOut: false,
    pendingWicketCost: 0,
    lastBallOutcome: null,
    usedQuestions: {},
    catStats: {},
    innings1: null,
    innings2: null,
    superOver1: null,
    superOver2: null,
    activeInnings: null,
    suddenDeath: { active: false, phase: 'A', aCorrect: null },
    winner: null,
    resultText: ''
  };
}

function runCoinToss(mState, forcedWinner = null) {
  const winner = forcedWinner || (Math.random() < 0.5 ? 'A' : 'B');
  mState.tossWinner = winner;
  mState.phase = 'toss-choice';
  return winner;
}

function chooseTossDecision(mState, decision) {
  const tw = mState.tossWinner || 'A';
  const other = tw === 'A' ? 'B' : 'A';
  if (decision === 'bat') {
    mState.innings1Bat = tw;
    mState.innings1Bowl = other;
  } else {
    mState.innings1Bat = other;
    mState.innings1Bowl = tw;
  }
  mState.inningsNumber = 1;
  mState.innings1 = createInningsRecord(mState.innings1Bat, mState.innings1Bowl, mState.overs, MATCH_CONFIG.wicketsPerSide);
  mState.activeInnings = mState.innings1;
  mState.phase = 'bowler-pick';
  return mState;
}

function isPowerplayActiveThisBall(mState, inn = mState.activeInnings) {
  if (!MATCH_CONFIG.powerplayEnabled || !inn || mState.isSuperOver) return false;
  const currentOverIdx = Math.floor(inn.balls / MATCH_CONFIG.ballsPerOver);
  return inn.powerplayActiveOver === currentOverIdx;
}

function canCallPowerplay(mState, inn = mState.activeInnings) {
  if (!MATCH_CONFIG.powerplayEnabled || !inn || mState.isSuperOver) return false;
  if (inn.powerplayLeft <= 0 || inn.powerplayUsed) return false;
  return inn.balls % MATCH_CONFIG.ballsPerOver === 0;
}

function callPowerplay(mState) {
  const inn = mState.activeInnings;
  if (!canCallPowerplay(mState, inn)) return false;
  inn.powerplayLeft -= 1;
  inn.powerplayUsed = true;
  inn.powerplayActiveOver = Math.floor(inn.balls / MATCH_CONFIG.ballsPerOver);
  return true;
}

function pickMatchCategory(mState, category, isGoogly = false) {
  const inn = mState.activeInnings;
  const useGoogly = Boolean(isGoogly && inn && inn.googlyLeft > 0);
  if (useGoogly) inn.googlyLeft -= 1;
  mState.pickedCategory = category;
  mState.isGoogly = useGoogly;
  mState.phase = 'batter-pick';
  return mState;
}

function pickMatchShot(mState, shotKey) {
  mState.pickedShot = shotKey;
  mState.isDRSRetry = false;
  mState.pendingOut = false;
  mState.pendingWicketCost = 0;
  mState.phase = 'question';
  return mState;
}

function recordBallOnInnings(mState, { outcomeKey, runsScored, wicketsLost, symbol, countedQuestion, success, wasPowerplay, wasFreeHit, earnedFreeHit }) {
  const inn = mState.activeInnings;
  inn.balls += 1;
  inn.runs += runsScored;
  if (wasPowerplay) inn.powerplayRuns += runsScored;
  if (runsScored >= 4 && runsScored < 6) inn.fours += 1;
  if (runsScored >= 6) {
    if (runsScored === 8) inn.fours += 1;
    else inn.sixes += 1;
  }
  inn.wickets += wicketsLost;

  if (countedQuestion) {
    inn.qAsked += 1;
    if (success) inn.qCorrect += 1;
    const cat = mState.pickedCategory || 'General';
    if (!mState.catStats[cat]) mState.catStats[cat] = { asked: 0, correct: 0 };
    mState.catStats[cat].asked += 1;
    if (success) mState.catStats[cat].correct += 1;
  }

  if (inn.thisOver.length >= MATCH_CONFIG.ballsPerOver) inn.thisOver = [];
  inn.thisOver.push({ sym: symbol, pp: wasPowerplay, fh: wasFreeHit });
  inn.ballLog.push({
    ball: inn.balls,
    shot: mState.pickedShot,
    category: mState.pickedCategory,
    runs: runsScored,
    wicketsLost,
    outcomeKey,
    wasPowerplay,
    wasFreeHit
  });

  mState.lastBallOutcome = {
    outcomeKey,
    runsScored,
    wicketsLost,
    isOut: wicketsLost > 0,
    symbol,
    shot: mState.pickedShot,
    category: mState.pickedCategory,
    isGoogly: mState.isGoogly,
    wasDRSRetry: mState.isDRSRetry,
    wasPowerplay,
    wasFreeHit,
    earnedFreeHit
  };
}

function applyMatchAnswer(mState, { success, clueNumber = 5 } = {}) {
  const inn = mState.activeInnings;
  const shotCfg = MATCH_CONFIG.shots[mState.pickedShot] || MATCH_CONFIG.shots.defend;
  const wasPowerplay = isPowerplayActiveThisBall(mState, inn);
  const wasFreeHit = Boolean(MATCH_CONFIG.streakFreeHitEnabled && inn.freeHitActive);

  if (success) {
    let baseRuns = shotCfg.runs;
    if (mState.isGoogly) {
      const bonus = MATCH_CONFIG.googly.clueBonusRuns[clueNumber] ?? 1;
      baseRuns = Math.max(baseRuns, bonus);
    }
    const runsScored = wasPowerplay ? baseRuns * MATCH_CONFIG.powerplayMultiplier : baseRuns;

    let earnedFreeHit = false;
    if (wasFreeHit) {
      inn.freeHitActive = false;
      inn.streak = 0;
    } else if (MATCH_CONFIG.streakFreeHitEnabled) {
      inn.streak += 1;
      if (inn.streak >= MATCH_CONFIG.streakLength) {
        inn.freeHitActive = true;
        earnedFreeHit = true;
      }
    }

    const outcomeKey = mState.isDRSRetry ? 'drsSaved'
      : baseRuns >= 6 ? '6'
      : baseRuns >= 4 ? '4'
      : '1';
    const symbol = baseRuns >= 6 ? '6' : baseRuns >= 4 ? '4' : '1';

    recordBallOnInnings(mState, {
      outcomeKey,
      runsScored,
      wicketsLost: 0,
      symbol,
      countedQuestion: true,
      success: true,
      wasPowerplay,
      wasFreeHit,
      earnedFreeHit
    });
    mState.pendingOut = false;
    mState.pendingWicketCost = 0;
    return finalizeBallTransition(mState);
  }

  // Wrong or timeout
  inn.streak = 0;

  // Free Hit protection: cannot get out! Counts as dot ball and Free Hit ends.
  if (wasFreeHit) {
    inn.freeHitActive = false;
    recordBallOnInnings(mState, {
      outcomeKey: 'freeHitUsed',
      runsScored: 0,
      wicketsLost: 0,
      symbol: 'dot',
      countedQuestion: true,
      success: false,
      wasPowerplay,
      wasFreeHit: true,
      earnedFreeHit: false
    });
    mState.pendingOut = false;
    mState.pendingWicketCost = 0;
    return finalizeBallTransition(mState);
  }

  if (shotCfg.outOnWrong) {
    const wktsRemaining = Math.max(0, inn.maxWickets - inn.wickets);
    const wicketCost = wasPowerplay
      ? Math.min(MATCH_CONFIG.powerplayWicketCost, wktsRemaining)
      : Math.min(1, wktsRemaining);

    if (!mState.isDRSRetry && inn.drsLeft > 0) {
      mState.pendingOut = true;
      mState.pendingWicketCost = wicketCost;
      mState.lastBallOutcome = {
        outcomeKey: 'pending-out',
        runsScored: 0,
        wicketsLost: wicketCost,
        isOut: true,
        symbol: 'W',
        shot: mState.pickedShot,
        category: mState.pickedCategory,
        isGoogly: mState.isGoogly,
        wasPowerplay,
        wasFreeHit: false,
        canReview: true
      };
      mState.phase = 'result';
      return mState;
    }

    recordBallOnInnings(mState, {
      outcomeKey: 'wicket',
      runsScored: 0,
      wicketsLost: wicketCost,
      symbol: 'W',
      countedQuestion: true,
      success: false,
      wasPowerplay,
      wasFreeHit: false,
      earnedFreeHit: false
    });
    mState.pendingOut = false;
    mState.pendingWicketCost = 0;
    return finalizeBallTransition(mState);
  }

  // Defend wrong/timeout = safe dot ball
  recordBallOnInnings(mState, {
    outcomeKey: 'dot',
    runsScored: 0,
    wicketsLost: 0,
    symbol: 'dot',
    countedQuestion: true,
    success: false,
    wasPowerplay,
    wasFreeHit: false,
    earnedFreeHit: false
  });
  mState.pendingOut = false;
  mState.pendingWicketCost = 0;
  return finalizeBallTransition(mState);
}

function useMatchDRS(mState) {
  const inn = mState.activeInnings;
  if (!inn || inn.drsLeft <= 0 || !mState.pendingOut) return false;
  inn.drsLeft -= 1;
  mState.isDRSRetry = true;
  mState.pendingOut = false;
  mState.pendingWicketCost = 0;
  mState.phase = 'question';
  return true;
}

function declineMatchDRS(mState) {
  if (!mState.pendingOut) return mState;
  const inn = mState.activeInnings;
  const wasPowerplay = isPowerplayActiveThisBall(mState, inn);
  const cost = mState.pendingWicketCost || 1;
  recordBallOnInnings(mState, {
    outcomeKey: 'wicket',
    runsScored: 0,
    wicketsLost: cost,
    symbol: 'W',
    countedQuestion: true,
    success: false,
    wasPowerplay,
    wasFreeHit: false,
    earnedFreeHit: false
  });
  mState.pendingOut = false;
  mState.pendingWicketCost = 0;
  return finalizeBallTransition(mState);
}

function isInningsOver(mState, inn) {
  const maxBalls = inn.maxOvers * MATCH_CONFIG.ballsPerOver;
  if (inn.wickets >= inn.maxWickets) return true;
  if (inn.balls >= maxBalls) return true;
  if ((mState.inningsNumber === 2 || mState.inningsNumber === 4) && mState.target !== null && inn.runs >= mState.target) {
    return true;
  }
  return false;
}

function finalizeBallTransition(mState) {
  const inn = mState.activeInnings;
  if (!isInningsOver(mState, inn)) {
    mState.phase = 'result';
    return mState;
  }

  if (mState.inningsNumber === 1) {
    mState.target = mState.innings1.runs + 1;
    mState.phase = 'innings-break';
    return mState;
  }

  if (mState.inningsNumber === 2) {
    const r1 = mState.innings1.runs;
    const r2 = mState.innings2.runs;
    if (r2 > r1) {
      const wktsLeft = Math.max(0, mState.innings2.maxWickets - mState.innings2.wickets);
      mState.winner = mState.innings2.battingTeam;
      mState.resultText = `${mState.teams[mState.winner]} won by ${wktsLeft} wicket${wktsLeft === 1 ? '' : 's'}`;
      mState.phase = 'finished';
    } else if (r1 > r2) {
      const margin = r1 - r2;
      mState.winner = mState.innings1.battingTeam;
      mState.resultText = `${mState.teams[mState.winner]} won by ${margin} run${margin === 1 ? '' : 's'}`;
      mState.phase = 'finished';
    } else {
      mState.isSuperOver = true;
      mState.phase = 'superover-break';
    }
    return mState;
  }

  if (mState.inningsNumber === 3) {
    mState.target = mState.superOver1.runs + 1;
    mState.phase = 'innings-break';
    return mState;
  }

  if (mState.inningsNumber === 4) {
    const r1 = mState.superOver1.runs;
    const r2 = mState.superOver2.runs;
    if (r2 > r1) {
      mState.winner = mState.superOver2.battingTeam;
      mState.resultText = `${mState.teams[mState.winner]} won the Super Over!`;
      mState.phase = 'finished';
    } else if (r1 > r2) {
      mState.winner = mState.superOver1.battingTeam;
      mState.resultText = `${mState.teams[mState.winner]} won the Super Over!`;
      mState.phase = 'finished';
    } else {
      mState.suddenDeath = { active: true, phase: mState.superOver1.battingTeam, aCorrect: null };
      mState.phase = 'sudden-death';
    }
    return mState;
  }
  return mState;
}

function advanceAfterBallResult(mState) {
  if (mState.phase === 'result') {
    mState.pickedCategory = null;
    mState.pickedShot = null;
    mState.isGoogly = false;
    mState.isDRSRetry = false;
    mState.phase = 'bowler-pick';
  }
  return mState;
}

function startNextInnings(mState) {
  if (mState.inningsNumber === 1) {
    mState.inningsNumber = 2;
    mState.innings2 = createInningsRecord(mState.innings1Bowl, mState.innings1Bat, mState.overs, MATCH_CONFIG.wicketsPerSide);
    mState.activeInnings = mState.innings2;
    mState.phase = 'bowler-pick';
  } else if (mState.phase === 'superover-break') {
    mState.inningsNumber = 3;
    mState.isSuperOver = true;
    mState.target = null;
    mState.superOver1 = createInningsRecord(mState.innings1Bat, mState.innings1Bowl, MATCH_CONFIG.superOverOvers, MATCH_CONFIG.superOverWickets);
    mState.activeInnings = mState.superOver1;
    mState.phase = 'bowler-pick';
  } else if (mState.inningsNumber === 3) {
    mState.inningsNumber = 4;
    mState.superOver2 = createInningsRecord(mState.innings1Bowl, mState.innings1Bat, MATCH_CONFIG.superOverOvers, MATCH_CONFIG.superOverWickets);
    mState.activeInnings = mState.superOver2;
    mState.phase = 'bowler-pick';
  }
  return mState;
}

function applySuddenDeathAnswer(mState, success) {
  const sd = mState.suddenDeath;
  const firstTeam = mState.superOver1?.battingTeam || 'A';
  const secondTeam = mState.superOver2?.battingTeam || 'B';

  if (sd.phase === firstTeam) {
    sd.aCorrect = success;
    sd.phase = secondTeam;
    return { resolved: false, nextTeam: secondTeam };
  }

  const firstGot = sd.aCorrect;
  const secondGot = success;
  if (firstGot && !secondGot) {
    mState.winner = firstTeam;
    mState.resultText = `${mState.teams[firstTeam]} won in sudden death!`;
    mState.phase = 'finished';
    return { resolved: true, winner: firstTeam };
  }
  if (!firstGot && secondGot) {
    mState.winner = secondTeam;
    mState.resultText = `${mState.teams[secondTeam]} won in sudden death!`;
    mState.phase = 'finished';
    return { resolved: true, winner: secondTeam };
  }

  sd.phase = firstTeam;
  sd.aCorrect = null;
  return { resolved: false, nextTeam: firstTeam, tiedAgain: true };
}

function formatOvers(balls, ballsPerOver = MATCH_CONFIG.ballsPerOver) {
  return `${Math.floor(balls / ballsPerOver)}.${balls % ballsPerOver}`;
}

function computeRunRate(runs, balls, ballsPerOver = MATCH_CONFIG.ballsPerOver) {
  if (balls <= 0) return '0.00';
  return (runs / (balls / ballsPerOver)).toFixed(2);
}

/* ═══════════════════════════════════════════════════════════════
   3. COMMENTARY VARIATIONS (6+ per outcome)
═══════════════════════════════════════════════════════════════ */

const COMMENTARY_LINES = {
  dot: [
    "Tight line! The batter blocks it cleanly for no run.",
    "Played back down the pitch — dot ball builds the pressure.",
    "Beaten outside off! No run added to the total.",
    "Firm defence, straight to cover. Zero off that delivery.",
    "Disciplined length, well defended, no gap found.",
    "Good bowling! Keeps the batter quiet on that ball."
  ],
  '1': [
    "Nudged into the leg side for a brisk single!",
    "Soft hands and quick feet — they scamper through for one.",
    "Placed into the gap for a tidy run.",
    "Tapped toward mid-on and the strike rotates cleanly.",
    "Smart cricket! Keeps the scoreboard ticking.",
    "Compact stroke off the back foot — easy single taken."
  ],
  '4': [
    "Cracking drive through extra cover — boundary runs!",
    "Timed to perfection! Races across the turf to the rope.",
    "Leans into the drive and threads the gap cleanly!",
    "Crisp off the sweet spot — nobody is chasing that boundary!",
    "Elegant punch past mid-off, all the way to the fence!",
    "Pierces the infield with authority!"
  ],
  '6': [
    "Launched deep into the night sky — maximum!",
    "Clean swing through the line and it clears the ropes!",
    "Massive hit! Straight over the sightscreen!",
    "Picked the length early and deposited it into the stands!",
    "Huge slog! That ball sailed miles over long-on!",
    "Pure power off the middle of the bat — maximum!"
  ],
  wicket: [
    "Timber! Clean through the gate — the stumps are shattered!",
    "Caught in the deep! A risky shot finds the fielder!",
    "Bowled out! Big breakthrough for the fielding side!",
    "Gone! Mistimed stroke and the celebration begins!",
    "Up goes the finger — huge wicket at a crucial moment!",
    "Edged and taken! The bowler wins that duel!"
  ],
  drsSaved: [
    "Review overturned! The batter survives and collects the runs!",
    "DRS saves the day! Big celebration from the batting camp!",
    "Decision reversed on review — what a lifeline!",
    "Sharp review! Not out, and the runs stand!",
    "Technology backs the batter — runs added after the Review!",
    "Overturned! From walking off to adding runs on the board!"
  ],
  powerplayCalled: [
    "Powerplay called! Double runs on offer — and double danger on wickets!",
    "Fielding restrictions on! This over is double or double-trouble!",
    "The batter signals Powerplay — every boundary counts for twice as much!",
    "High stakes over! Powerplay activated for the next six balls!",
    "Bold call from the crease — Powerplay is live for this over!",
    "Lights up! Powerplay over begins with double runs at stake!"
  ],
  freeHitEarned: [
    "Three in a row! Momentum Free Hit earned for the next ball!",
    "Hat-trick of right answers! Free Hit unlocked on the next delivery!",
    "Unstoppable rhythm! The batter earns a Free Hit next ball!",
    "Momentum surges! Next delivery is a risk-free Free Hit!",
    "Three straight connections — Free Hit light flashes on!",
    "Locked in! The batter carries a Free Hit into the next ball!"
  ],
  freeHitUsed: [
    "Free Hit survived! Missed the big swing, but stays safely at the crease.",
    "No damage done on the Free Hit — dot ball, batter survives!",
    "Swung hard on the Free Hit and missed — safe as houses!",
    "Free Hit goes begging! Zero runs, zero wickets lost.",
    "Bowler escapes on the Free Hit — dot ball!",
    "Safe miss on the Free Hit — back to normal play next ball."
  ]
};

function pickCommentary(outcomeKey, mState) {
  const pool = COMMENTARY_LINES[outcomeKey] || COMMENTARY_LINES.dot;
  const line = pool[Math.floor(Math.random() * pool.length)];
  const inn = mState?.activeInnings;
  if (!inn) return line;
  return `${line} (${inn.runs}/${inn.wickets} after ${formatOvers(inn.balls)} ov)`;
}

/* ═══════════════════════════════════════════════════════════════
   4. VS COMPUTER AI
═══════════════════════════════════════════════════════════════ */

function aiPickCategory(mState) {
  const cats = typeof getQuestionCategories === 'function'
    ? getQuestionCategories()
    : ['IPL', 'World Cups', 'Test records', 'Rules and terminology', 'Legendary players', 'Stadiums and trivia'];
  const weights = cats.map(c => {
    const st = mState.catStats[c];
    if (!st || st.asked === 0) return 1.0;
    const acc = st.correct / st.asked;
    return 0.4 + (1 - acc) * 1.8;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < cats.length; i++) {
    r -= weights[i];
    if (r <= 0) return cats[i];
  }
  return cats[0];
}

function aiShouldCallPowerplay(mState) {
  const inn = mState.activeInnings;
  if (!canCallPowerplay(mState, inn)) return false;
  const currentOver = Math.floor(inn.balls / MATCH_CONFIG.ballsPerOver);
  const oversLeft = inn.maxOvers - currentOver;
  if (oversLeft <= 2) return true;
  if ((mState.inningsNumber === 2) && mState.target !== null) {
    const ballsLeft = Math.max(1, inn.maxOvers * MATCH_CONFIG.ballsPerOver - inn.balls);
    const rrr = ((mState.target - inn.runs) / ballsLeft) * 6;
    const crr = inn.balls > 0 ? (inn.runs / (inn.balls / 6)) : 0;
    if (rrr > crr + 2) return true;
  }
  return false;
}

function aiPickShot(mState) {
  const inn = mState.activeInnings;
  const maxBalls = inn.maxOvers * MATCH_CONFIG.ballsPerOver;
  const ballsLeft = Math.max(1, maxBalls - inn.balls);
  const wktsLeft = inn.maxWickets - inn.wickets;

  if (MATCH_CONFIG.streakFreeHitEnabled && inn.freeHitActive) {
    return Math.random() < 0.8 ? 'slog' : 'drive';
  }

  if ((mState.inningsNumber === 2 || mState.inningsNumber === 4) && mState.target !== null) {
    const needed = mState.target - inn.runs;
    const rpoNeeded = (needed / ballsLeft) * 6;
    if (needed <= 1) return 'defend';
    if (rpoNeeded > 14 && wktsLeft >= 1) return 'slog';
    if (rpoNeeded > 8) return Math.random() < 0.6 ? 'drive' : 'slog';
    return Math.random() < 0.55 ? 'defend' : 'drive';
  }

  if (ballsLeft <= 3 && wktsLeft >= 2) return Math.random() < 0.6 ? 'slog' : 'drive';
  const r = Math.random();
  return r < 0.45 ? 'defend' : r < 0.82 ? 'drive' : 'slog';
}

function aiSimulateAnswer(mState, shotKey) {
  const diff = mState.difficulty === 'all' ? 'medium' : (mState.difficulty || 'easy');
  const probs = MATCH_CONFIG.aiProbabilities[diff] || MATCH_CONFIG.aiProbabilities.medium;
  const p = probs[shotKey] ?? 0.65;
  return Math.random() < p;
}

/* ═══════════════════════════════════════════════════════════════
   5. QUIZ MATCH UI CONTROLLER
═══════════════════════════════════════════════════════════════ */

const MATCH_LS_KEY = 'cricFour_quizMatchStats_v1';

const QuizMatchUI = {
  state: null,
  selectedOvers: MATCH_CONFIG.defaultOvers,
  passDeviceConfirmed: false,
  stats: { matchesPlayed: 0, wins: 0, highestScore: 0, sixesHit: 0 },

  init() {
    this.loadStats();
    this.wireSetup();
  },

  loadStats() {
    try {
      const raw = localStorage.getItem(MATCH_LS_KEY);
      if (raw) this.stats = { ...this.stats, ...JSON.parse(raw) };
    } catch (_) {}
  },

  saveStats(mState) {
    try {
      this.stats.matchesPlayed += 1;
      if (mState.mode === 'vs-computer' && mState.winner === 'A') this.stats.wins += 1;
      else if (mState.mode === 'two-player' && mState.winner && mState.winner !== 'tie') this.stats.wins += 1;
      const s1 = mState.innings1?.runs || 0;
      const s2 = mState.innings2?.runs || 0;
      this.stats.highestScore = Math.max(this.stats.highestScore, s1, s2);
      this.stats.sixesHit += (mState.innings1?.sixes || 0) + (mState.innings2?.sixes || 0);
      localStorage.setItem(MATCH_LS_KEY, JSON.stringify(this.stats));
    } catch (_) {}
  },

  openSetup(mode) {
    this._pendingMode = mode;
    const isCPU = mode === 'vs-computer';
    document.getElementById('matchTeamBLabel').textContent = isCPU ? 'Computer Team' : 'Team B';
    document.getElementById('matchTeamBInput').placeholder = isCPU ? 'CPU' : 'Team B';
    document.getElementById('matchTossPanel').hidden = true;
    document.getElementById('matchSetupPanel').hidden = false;
    CF.showScreen('matchSetupScreen');
  },

  wireSetup() {
    document.querySelectorAll('.overs-btn[data-overs]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.overs-btn[data-overs]').forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        this.selectedOvers = parseInt(btn.dataset.overs, 10) || 2;
      });
    });

    document.getElementById('matchStartTossBtn')?.addEventListener('click', () => {
      const teamA = document.getElementById('matchTeamAInput').value.trim() || 'Team A';
      const teamB = document.getElementById('matchTeamBInput').value.trim() ||
        (this._pendingMode === 'vs-computer' ? 'CPU' : 'Team B');

      this.state = createMatchState({
        overs: this.selectedOvers,
        difficulty: CF.state.difficulty || 'easy',
        mode: this._pendingMode || 'two-player',
        teamA,
        teamB
      });

      const winner = runCoinToss(this.state);
      document.getElementById('matchSetupPanel').hidden = true;
      document.getElementById('matchTossPanel').hidden = false;
      document.getElementById('matchTossWinnerText').textContent = `${this.state.teams[winner]} won the toss!`;

      if (this.state.mode === 'vs-computer' && winner === 'B') {
        document.getElementById('matchTossChoices').hidden = true;
        document.getElementById('matchTossCpuMsg').hidden = false;
        const cpuChoice = Math.random() < 0.5 ? 'bat' : 'bowl';
        document.getElementById('matchTossCpuMsg').textContent = `${this.state.teams.B} chose to ${cpuChoice} first.`;
        setTimeout(() => {
          chooseTossDecision(this.state, cpuChoice);
          this.enterMatchScreen();
        }, 1200);
      } else {
        document.getElementById('matchTossChoices').hidden = false;
        document.getElementById('matchTossCpuMsg').hidden = true;
      }
    });

    document.getElementById('matchTossBatBtn')?.addEventListener('click', () => {
      chooseTossDecision(this.state, 'bat');
      this.enterMatchScreen();
    });
    document.getElementById('matchTossBowlBtn')?.addEventListener('click', () => {
      chooseTossDecision(this.state, 'bowl');
      this.enterMatchScreen();
    });
    document.getElementById('matchBackToHomeBtn')?.addEventListener('click', () => CF.showScreen('homeScreen'));

    document.getElementById('matchBreakContinueBtn')?.addEventListener('click', () => {
      startNextInnings(this.state);
      this.enterMatchScreen();
    });

    document.getElementById('matchRematchBtn')?.addEventListener('click', () => {
      this.openSetup(this.state.mode);
    });
    document.getElementById('matchHomeBtn')?.addEventListener('click', () => CF.showScreen('homeScreen'));
    document.getElementById('matchShareBtn')?.addEventListener('click', () => {
      const txt = this.buildShareSummary();
      navigator.clipboard?.writeText(txt)
        .then(() => CF.showToast('Match summary copied!'))
        .catch(() => CF.showToast(txt, 3500));
    });
  },

  enterMatchScreen() {
    CF.showScreen('matchScreen');
    this.renderMatch();
  },

  renderMatch() {
    const m = this.state;
    const inn = m.activeInnings;
    if (!inn) return;

    const batName  = m.teams[inn.battingTeam];
    const bowlName = m.teams[inn.bowlingTeam];
    const isPP     = isPowerplayActiveThisBall(m, inn);
    const isFH     = Boolean(MATCH_CONFIG.streakFreeHitEnabled && inn.freeHitActive);

    document.getElementById('mBatName').textContent  = batName;
    document.getElementById('mBowlName').textContent = bowlName;
    document.getElementById('mScore').textContent    = `${inn.runs}/${inn.wickets}`;
    document.getElementById('mOvers').textContent    = `${formatOvers(inn.balls)} / ${inn.maxOvers}.0 ov`;
    document.getElementById('mCrr').textContent      = `CRR ${computeRunRate(inn.runs, inn.balls)}`;

    const ppBadge = document.getElementById('mPowerplayBadge');
    const fhBadge = document.getElementById('mFreeHitBadge');
    if (ppBadge) ppBadge.hidden = !isPP;
    if (fhBadge) fhBadge.hidden = !isFH;

    const streakRow = document.getElementById('mStreakRow');
    if (streakRow) {
      if (!MATCH_CONFIG.streakFreeHitEnabled) {
        streakRow.hidden = true;
      } else {
        streakRow.hidden = false;
        const bats = streakRow.querySelector('#mStreakBats');
        bats.innerHTML = Array.from({ length: MATCH_CONFIG.streakLength }, (_, idx) => {
          const lit = isFH || idx < inn.streak;
          return `<span class="streak-bat ${lit ? 'is-lit' : ''}" aria-hidden="true">🏏</span>`;
        }).join('');
        streakRow.setAttribute('aria-label', isFH ? 'Momentum Free Hit active' : `Momentum streak ${inn.streak} of ${MATCH_CONFIG.streakLength}`);
      }
    }

    const chaseEl = document.getElementById('mChaseInfo');
    if ((m.inningsNumber === 2 || m.inningsNumber === 4) && m.target !== null) {
      const maxBalls = inn.maxOvers * MATCH_CONFIG.ballsPerOver;
      const ballsLeft = Math.max(0, maxBalls - inn.balls);
      const runsNeeded = Math.max(0, m.target - inn.runs);
      const rrr = ballsLeft > 0 ? ((runsNeeded / ballsLeft) * 6).toFixed(2) : '0.00';
      chaseEl.textContent = `Target ${m.target} · Need ${runsNeeded} off ${ballsLeft} balls · RRR ${rrr}`;
      chaseEl.hidden = false;
    } else {
      chaseEl.hidden = true;
    }

    const tags = [
      m.isSuperOver ? 'SUPER OVER' : '',
      isPP ? 'POWERPLAY (2x)' : '',
      isFH ? 'FREE HIT' : ''
    ].filter(Boolean).join(' · ');

    document.getElementById('mRoleBanner').textContent =
      `${tags ? tags + ' · ' : ''}Bowling: ${bowlName} · Batting: ${batName}`;

    const overEl = document.getElementById('mThisOver');
    overEl.innerHTML = '';
    for (let i = 0; i < MATCH_CONFIG.ballsPerOver; i++) {
      const item = inn.thisOver[i];
      const sym = item?.sym;
      const dot = document.createElement('span');
      dot.className = 'over-ball'
        + (sym ? ` ball-${sym}` : '')
        + (item?.pp ? ' is-pp' : '')
        + (item?.fh ? ' is-fh' : '');
      dot.textContent = sym === 'dot' ? '•' : (sym || '');
      dot.setAttribute('aria-label', sym ? `Ball ${i + 1}: ${sym}` : `Ball ${i + 1}: upcoming`);
      overEl.appendChild(dot);
    }

    const stepBox = document.getElementById('mStepBox');
    stepBox.innerHTML = '';

    if (m.phase === 'bowler-pick') {
      this.renderBowlerStep(stepBox);
    } else if (m.phase === 'batter-pick') {
      this.renderBatterStep(stepBox);
    } else if (m.phase === 'question') {
      this.renderQuestionStep(stepBox);
    } else if (m.phase === 'result') {
      this.renderResultStep(stepBox);
    } else if (m.phase === 'innings-break' || m.phase === 'superover-break') {
      this.renderBreakScreen();
    } else if (m.phase === 'sudden-death') {
      this.runSuddenDeathStep(stepBox);
    } else if (m.phase === 'finished') {
      this.renderSummaryScreen();
    }
  },

  renderBowlerStep(container) {
    const m = this.state;
    const inn = m.activeInnings;
    const bowlName = m.teams[inn.bowlingTeam];

    if (m.mode === 'vs-computer' && inn.bowlingTeam === 'B') {
      container.innerHTML = `<p class="m-prompt">${bowlName} is choosing a delivery…</p>`;
      setTimeout(() => {
        const cat = aiPickCategory(m);
        pickMatchCategory(m, cat, false);
        this.renderMatch();
      }, 700);
      return;
    }

    const cats = typeof getQuestionCategories === 'function'
      ? getQuestionCategories()
      : ['IPL', 'World Cups', 'Test records', 'Rules and terminology', 'Legendary players', 'Stadiums and trivia'];
    let googlyOn = false;

    container.innerHTML = `
      <p class="m-prompt">${bowlName} (Bowler): Pick the question category</p>
      <div class="m-cat-grid" id="mCatGrid"></div>
      ${inn.googlyLeft > 0 && window.ChallengeRegistry?.whoami ? `
        <button type="button" class="btn-secondary m-googly-btn" id="mGooglyToggle" aria-pressed="false">
          Bowl a Googly (Who Am I? · ${inn.googlyLeft} left)
        </button>` : ''}
    `;

    const googlyBtn = container.querySelector('#mGooglyToggle');
    googlyBtn?.addEventListener('click', () => {
      googlyOn = !googlyOn;
      googlyBtn.setAttribute('aria-pressed', String(googlyOn));
      googlyBtn.classList.toggle('is-active', googlyOn);
    });

    const grid = container.querySelector('#mCatGrid');
    cats.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm-choice-btn';
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        pickMatchCategory(m, cat, googlyOn);
        this.passDeviceConfirmed = false;
        this.renderMatch();
      });
      grid.appendChild(btn);
    });
  },

  renderBatterStep(container) {
    const m = this.state;
    const inn = m.activeInnings;
    const batName = m.teams[inn.battingTeam];

    if (m.mode === 'two-player' && !this.passDeviceConfirmed) {
      container.innerHTML = `
        <div class="m-pass-box">
          <p class="m-prompt">Pass device to <strong>${batName}</strong> (Batter)</p>
          <p class="m-sub">${m.teams[inn.bowlingTeam]} bowled: <strong>${m.pickedCategory}</strong>${m.isGoogly ? ' (GOOGLY!)' : ''}</p>
          <button type="button" class="btn-primary" id="mPassReadyBtn">Ready to Bat</button>
        </div>
      `;
      container.querySelector('#mPassReadyBtn').addEventListener('click', () => {
        this.passDeviceConfirmed = true;
        this.renderMatch();
      });
      return;
    }

    if (m.mode === 'vs-computer' && inn.battingTeam === 'B') {
      container.innerHTML = `<p class="m-prompt">${batName} is sizing up the field…</p>`;
      setTimeout(() => {
        if (aiShouldCallPowerplay(m)) {
          callPowerplay(m);
          CF.playSound('powerplay');
          document.getElementById('mCommentary').textContent = pickCommentary('powerplayCalled', m);
        }
        const shot = aiPickShot(m);
        pickMatchShot(m, shot);
        const ok = aiSimulateAnswer(m, shot);
        applyMatchAnswer(m, { success: ok, clueNumber: 4 });
        this.showBallAnimation(m.lastBallOutcome);
        this.renderMatch();
      }, 900);
      return;
    }

    const isPP = isPowerplayActiveThisBall(m, inn);
    const isFH = Boolean(MATCH_CONFIG.streakFreeHitEnabled && inn.freeHitActive);
    const mult = isPP ? MATCH_CONFIG.powerplayMultiplier : 1;
    const showPPControls = MATCH_CONFIG.powerplayEnabled && !m.isSuperOver && (inn.balls % MATCH_CONFIG.ballsPerOver === 0 || inn.powerplayUsed);

    container.innerHTML = `
      <p class="m-prompt">${batName} (Batter): Choose your shot</p>
      <p class="m-sub">Bowled by ${m.teams[inn.bowlingTeam]} · Category: <strong>${m.pickedCategory}</strong>${m.isGoogly ? ' · <strong>GOOGLY!</strong>' : ''}</p>
      ${isFH ? `<p class="m-fh-notice">FREE HIT ACTIVE — You cannot be out on this ball!</p>` : ''}
      ${showPPControls ? `
        <button type="button" class="btn-secondary m-pp-btn ${inn.powerplayUsed ? 'is-used' : ''}" id="mCallPowerplayBtn" ${!canCallPowerplay(m, inn) ? 'disabled' : ''}>
          ${inn.powerplayUsed ? 'Powerplay: Used' : 'Call Powerplay (2x runs · 2x wicket risk)'}
        </button>` : ''}
      <div class="m-shot-grid" id="mShotGrid"></div>
    `;

    const ppBtn = container.querySelector('#mCallPowerplayBtn');
    ppBtn?.addEventListener('click', () => {
      if (callPowerplay(m)) {
        CF.playSound('powerplay');
        const card = document.getElementById('mScoreboardCard');
        card?.classList.remove('anim-powerplay');
        void card?.offsetWidth;
        card?.classList.add('anim-powerplay');
        document.getElementById('mCommentary').textContent = pickCommentary('powerplayCalled', m);
        this.renderMatch();
      }
    });

    const grid = container.querySelector('#mShotGrid');
    ['defend', 'drive', 'slog'].forEach(key => {
      const cfg = MATCH_CONFIG.shots[key];
      const runsText = `+${cfg.runs * mult} run${cfg.runs * mult > 1 ? 's' : ''}`;
      const riskText = isFH ? 'Safe (Free Hit)' : (isPP && cfg.outOnWrong ? '2 Wickets on miss' : cfg.risk);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `m-shot-btn shot-${key}`;
      btn.innerHTML = `
        <span class="shot-title">${cfg.label}</span>
        <span class="shot-meta">${runsText} · ${riskText}</span>
      `;
      btn.addEventListener('click', () => {
        pickMatchShot(m, key);
        this.renderMatch();
      });
      grid.appendChild(btn);
    });
  },

  renderQuestionStep(container) {
    const m = this.state;
    const inn = m.activeInnings;
    const shotCfg = MATCH_CONFIG.shots[m.pickedShot] || MATCH_CONFIG.shots.defend;
    const contextLabel = `${m.teams[inn.bowlingTeam]} bowled ${m.pickedCategory} · ${m.teams[inn.battingTeam]} plays ${shotCfg.label}`;

    let raw;
    if (m.isGoogly && typeof pickChallengeQuestion === 'function') {
      const picked = pickChallengeQuestion('whoami', m.difficulty, 'all', m.usedQuestions);
      m.usedQuestions[picked.key] = true;
      raw = picked.raw;
    } else {
      const diff = shotCfg.difficulty || m.difficulty;
      const picked = pickMatchQuestion(m.pickedCategory, diff, m.usedQuestions);
      m.usedQuestions[picked.key] = true;
      raw = picked.raw;
    }

    const prepared = prepareChallengePayload(raw);
    container.innerHTML = `<p class="m-prompt">Ball in play — answer to score!</p>`;

    CF.openModalFromData(prepared, MATCH_CONFIG.questionSeconds, {
      contextLabel,
      onResult: (res) => {
        document.getElementById('questionModal').hidden = true;
        applyMatchAnswer(m, { success: !!res?.success, clueNumber: res?.detail?.clueNumber || 5 });
        this.showBallAnimation(m.lastBallOutcome);
        this.renderMatch();
      },
      onTimeout: () => {
        document.getElementById('questionModal').hidden = true;
        applyMatchAnswer(m, { success: false, clueNumber: 5 });
        this.showBallAnimation(m.lastBallOutcome);
        this.renderMatch();
      }
    });
  },

  showBallAnimation(outcome) {
    if (!outcome) return;
    const card = document.getElementById('mScoreboardCard');
    if (!card) return;
    card.classList.remove('anim-four', 'anim-six', 'anim-wicket', 'anim-freehit');
    void card.offsetWidth;
    if (outcome.runsScored >= 6) { card.classList.add('anim-six'); CF.playSound('six'); }
    else if (outcome.runsScored >= 4) { card.classList.add('anim-four'); CF.playSound('bat'); }
    else if (outcome.isOut) { card.classList.add('anim-wicket'); CF.playSound('wicket'); }
    else if (outcome.runsScored >= 1) { CF.playSound('bat'); }
    else { CF.playSound('wicket'); }

    if (outcome.earnedFreeHit) {
      setTimeout(() => {
        card.classList.add('anim-freehit');
        CF.playSound('freehit');
      }, 280);
    }
  },

  renderResultStep(container) {
    const m = this.state;
    const inn = m.activeInnings;
    const out = m.lastBallOutcome;
    const comm = document.getElementById('mCommentary');

    if (out?.outcomeKey === 'pending-out') {
      comm.textContent = `${m.teams[inn.battingTeam]} is given OUT (${out.wicketsLost} wkt${out.wicketsLost > 1 ? 's' : ''})! Review available.`;
      container.innerHTML = `
        <div class="m-result-box is-out">
          <p class="m-prompt">OUT! Use your DRS Review?</p>
          <p class="m-sub">${inn.drsLeft} Review remaining · ${out.wicketsLost > 1 ? 'Powerplay: costs 2 wickets!' : 'Costs 1 wicket.'}</p>
          <div class="m-drs-actions">
            <button type="button" class="btn-primary" id="mUseDrsBtn">Use DRS Review</button>
            <button type="button" class="btn-secondary" id="mAcceptOutBtn">Walk (Accept Out)</button>
          </div>
        </div>
      `;
      container.querySelector('#mUseDrsBtn').addEventListener('click', () => {
        useMatchDRS(m);
        this.renderMatch();
      });
      container.querySelector('#mAcceptOutBtn').addEventListener('click', () => {
        declineMatchDRS(m);
        this.showBallAnimation(m.lastBallOutcome);
        this.renderMatch();
      });
      return;
    }

    comm.textContent = out?.earnedFreeHit
      ? pickCommentary('freeHitEarned', m)
      : pickCommentary(out?.outcomeKey || 'dot', m);

    const label = out?.isOut
      ? (out.wicketsLost > 1 ? 'DOUBLE WICKET!' : 'WICKET!')
      : out?.runsScored > 0
        ? `+${out.runsScored} RUN${out.runsScored > 1 ? 'S' : ''}!`
        : (out?.wasFreeHit ? 'FREE HIT DOT' : 'DOT BALL');

    container.innerHTML = `
      <div class="m-result-box ${out?.isOut ? 'is-out' : 'is-safe'}">
        <p class="m-result-big">${label}</p>
        ${out?.earnedFreeHit ? `<p class="m-fh-notice">FREE HIT EARNED for the next ball!</p>` : ''}
        <button type="button" class="btn-primary" id="mNextBallBtn">Next Ball</button>
      </div>
    `;
    container.querySelector('#mNextBallBtn').addEventListener('click', () => {
      advanceAfterBallResult(m);
      this.renderMatch();
    });
  },

  renderBreakScreen() {
    const m = this.state;
    const isSO = m.phase === 'superover-break';
    document.getElementById('mBreakTitle').textContent = isSO ? 'Match Tied — Super Over!' : 'Innings Break';
    document.getElementById('mBreakSummary').textContent = isSO
      ? `Both teams finished on ${m.innings1.runs}. 1 over, 1 wicket each!`
      : `${m.teams[m.activeInnings.battingTeam]} scored ${m.activeInnings.runs}/${m.activeInnings.wickets} in ${formatOvers(m.activeInnings.balls)} overs.`;
    document.getElementById('mBreakTarget').textContent = isSO
      ? `${m.teams[m.innings1Bat]} bats first in the Super Over.`
      : `${m.teams[m.activeInnings.bowlingTeam]} needs ${m.target} runs to win.`;
    CF.showScreen('matchBreakScreen');
  },

  runSuddenDeathStep(container) {
    const m = this.state;
    const teamKey = m.suddenDeath.phase;
    const teamName = m.teams[teamKey];
    container.innerHTML = `<p class="m-prompt">Sudden Death Trivia — ${teamName}'s turn!</p>`;

    if (m.mode === 'vs-computer' && teamKey === 'B') {
      setTimeout(() => {
        const ok = aiSimulateAnswer(m, 'drive');
        applySuddenDeathAnswer(m, ok);
        this.renderMatch();
      }, 1000);
      return;
    }

    const picked = pickMatchQuestion(null, m.difficulty, m.usedQuestions);
    m.usedQuestions[picked.key] = true;
    const prepared = prepareChallengePayload(picked.raw);

    CF.openModalFromData(prepared, MATCH_CONFIG.questionSeconds, {
      contextLabel: `Sudden Death — ${teamName}`,
      onResult: (res) => {
        document.getElementById('questionModal').hidden = true;
        applySuddenDeathAnswer(m, !!res?.success);
        this.renderMatch();
      },
      onTimeout: () => {
        document.getElementById('questionModal').hidden = true;
        applySuddenDeathAnswer(m, false);
        this.renderMatch();
      }
    });
  },

  renderSummaryScreen() {
    const m = this.state;
    this.saveStats(m);
    document.getElementById('mSummaryResult').textContent = m.resultText;
    const i1 = m.innings1;
    const i2 = m.innings2;
    const fmtAcc = i => i && i.qAsked ? `${Math.round((i.qCorrect / i.qAsked) * 100)}%` : '—';

    document.getElementById('mSummaryCards').innerHTML = [i1, i2].filter(Boolean).map(inn => `
      <div class="m-sum-card">
        <h4>${m.teams[inn.battingTeam]}</h4>
        <p class="m-sum-score">${inn.runs}/${inn.wickets} <span>(${formatOvers(inn.balls)} ov)</span></p>
        <p class="m-sum-meta">4s: ${inn.fours} · 6s: ${inn.sixes} · Acc: ${fmtAcc(inn)}</p>
        <p class="m-sum-meta">${inn.powerplayUsed ? `Powerplay: ${inn.powerplayRuns} runs` : 'Powerplay: Unused'}</p>
      </div>
    `).join('');

    CF.showScreen('matchSummaryScreen');
  },

  buildShareSummary() {
    const m = this.state;
    const i1 = m.innings1;
    const i2 = m.innings2;
    return [
      `Cric Four: Quiz Match (${m.overs} overs)`,
      `${m.teams[i1.battingTeam]}: ${i1.runs}/${i1.wickets} (${formatOvers(i1.balls)})`,
      `${m.teams[i2.battingTeam]}: ${i2.runs}/${i2.wickets} (${formatOvers(i2.balls)})`,
      m.resultText
    ].join('\n');
  }
};

/* ═══════════════════════════════════════════════════════════════
   6. CONSOLE UNIT SELF-CHECKS (runMatchSelfChecks())
═══════════════════════════════════════════════════════════════ */

function runMatchSelfChecks() {
  const failures = [];
  const assert = (cond, msg) => { if (!cond) failures.push(msg); };

  // 1. Over & ball counting
  assert(formatOvers(0) === '0.0' && formatOvers(5) === '0.5' && formatOvers(6) === '1.0' && formatOvers(9) === '1.3', 'Over formatting failed');

  // 2. Powerplay: doubled runs, double wicket cost, once per innings, wicket cap
  const sp = createMatchState({ overs: 2, teamA: 'Alpha', teamB: 'Beta' });
  runCoinToss(sp, 'A');
  chooseTossDecision(sp, 'bat');
  assert(canCallPowerplay(sp) === true, 'Powerplay should be callable at ball 0');
  assert(callPowerplay(sp) === true && canCallPowerplay(sp) === false, 'Powerplay must be once per innings');
  pickMatchCategory(sp, 'IPL'); pickMatchShot(sp, 'drive'); applyMatchAnswer(sp, { success: true });
  assert(sp.innings1.runs === 8 && sp.innings1.powerplayRuns === 8, 'Powerplay Drive should score 8 runs');

  // Wrong slog during Powerplay -> DRS restores, declining costs 2 wickets
  advanceAfterBallResult(sp);
  pickMatchCategory(sp, 'IPL'); pickMatchShot(sp, 'slog'); applyMatchAnswer(sp, { success: false });
  assert(sp.pendingOut && sp.pendingWicketCost === 2, 'Powerplay wrong Slog should cost 2 wickets');
  useMatchDRS(sp);
  applyMatchAnswer(sp, { success: true });
  assert(sp.innings1.wickets === 0 && sp.innings1.runs === 20, 'DRS during Powerplay should restore wickets & score 12');

  // Next wrong slog in Powerplay (0 DRS left) -> loses 2 wickets
  advanceAfterBallResult(sp);
  pickMatchCategory(sp, 'IPL'); pickMatchShot(sp, 'slog'); applyMatchAnswer(sp, { success: false });
  assert(sp.innings1.wickets === 2, 'Second Powerplay wicket should leave 1 wicket remaining');

  // 1 wicket left -> Powerplay wicket caps at 1 remaining -> all out!
  advanceAfterBallResult(sp);
  pickMatchCategory(sp, 'IPL'); pickMatchShot(sp, 'slog'); applyMatchAnswer(sp, { success: false });
  assert(sp.innings1.wickets === 3 && sp.phase === 'innings-break' && sp.target === 21, 'Wicket cap at remaining wickets failed');

  // 3. Momentum Free Hit: 3 correct -> Free Hit -> wrong answer is dot ball -> streak resets
  startNextInnings(sp);
  for (let i = 0; i < 3; i++) {
    pickMatchCategory(sp, 'World Cups'); pickMatchShot(sp, 'defend'); applyMatchAnswer(sp, { success: true });
    advanceAfterBallResult(sp);
  }
  assert(sp.innings2.freeHitActive === true && sp.innings2.streak === 3, 'Free Hit should trigger after 3 correct');
  pickMatchCategory(sp, 'World Cups'); pickMatchShot(sp, 'slog'); applyMatchAnswer(sp, { success: false });
  assert(sp.innings2.wickets === 0 && !sp.pendingOut && sp.innings2.freeHitActive === false && sp.innings2.streak === 0, 'Wrong answer on Free Hit must be safe dot ball & reset streak');

  // 4. Target reached mid-over
  for (let i = 0; i < 3; i++) {
    advanceAfterBallResult(sp);
    pickMatchCategory(sp, 'World Cups'); pickMatchShot(sp, 'slog'); applyMatchAnswer(sp, { success: true });
  }
  assert(sp.phase === 'finished' && sp.winner === 'B' && sp.resultText.includes('won by 3 wickets'), 'Chase target win failed');

  // 5. Tie -> Super Over -> Sudden Death
  const st = createMatchState({ overs: 2, teamA: 'Red', teamB: 'Blue' });
  runCoinToss(st, 'A'); chooseTossDecision(st, 'bat');
  for (let b = 0; b < 12; b++) {
    pickMatchCategory(st, 'IPL'); pickMatchShot(st, 'defend'); applyMatchAnswer(st, { success: false });
    if (b < 11) advanceAfterBallResult(st);
  }
  startNextInnings(st);
  for (let b = 0; b < 12; b++) {
    pickMatchCategory(st, 'IPL'); pickMatchShot(st, 'defend'); applyMatchAnswer(st, { success: false });
    if (b < 11) advanceAfterBallResult(st);
  }
  assert(st.phase === 'superover-break' && st.isSuperOver === true, 'Tie -> Super Over failed');

  startNextInnings(st);
  assert(canCallPowerplay(st) === false, 'Powerplay must NOT be allowed in Super Over');
  pickMatchCategory(st, 'IPL'); pickMatchShot(st, 'slog'); applyMatchAnswer(st, { success: false });
  declineMatchDRS(st);
  startNextInnings(st);
  pickMatchCategory(st, 'IPL'); pickMatchShot(st, 'slog'); applyMatchAnswer(st, { success: false });
  declineMatchDRS(st);
  assert(st.phase === 'sudden-death', 'Super Over tie -> sudden death failed');

  const sd1 = applySuddenDeathAnswer(st, true);
  assert(!sd1.resolved, 'Sudden death should wait for 2nd team');
  const sd2 = applySuddenDeathAnswer(st, false);
  assert(sd2.resolved && st.phase === 'finished', 'Sudden death resolution failed');

  const res = { passed: failures.length === 0, total: 5, failures };
  if (typeof console !== 'undefined') console.log('[QuizMatch Self-Checks]', res);
  return res;
}

window.QuizMatch = {
  MATCH_CONFIG,
  createMatchState,
  runCoinToss,
  chooseTossDecision,
  canCallPowerplay,
  callPowerplay,
  pickMatchCategory,
  pickMatchShot,
  applyMatchAnswer,
  useMatchDRS,
  declineMatchDRS,
  advanceAfterBallResult,
  startNextInnings,
  applySuddenDeathAnswer,
  formatOvers,
  computeRunRate,
  runMatchSelfChecks,
  UI: QuizMatchUI
};
