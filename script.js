/**
 * script.js — Cric Four Game Logic
 *
 * Sections:
 *  1. Constants & State
 *  2. Screen management
 *  3. Home / Setup
 *  4. Game initialisation
 *  5. Board interaction (column selection, gravity)
 *  6. Question modal (unchanged API from Cric Tac Toe)
 *  7. Answer handling
 *  8. Win / Draw / Super Over detection
 *  9. Connect-4 AI (win → block → center-preference)
 * 10. Power-ups (Six! streak & DRS Review)
 * 11. Super Over tiebreaker
 * 12. End screen
 * 13. Sound engine (unchanged)
 * 14. LocalStorage persistence (new LS key)
 * 15. UI Utilities (toast, scoreboard, turn indicator)
 */

'use strict';

/* ═══════════════════════════════════════════════════════════════
   1. CONSTANTS & STATE
═══════════════════════════════════════════════════════════════ */

/** Board dimensions */
const ROWS = 6;
const COLS = 7;

/** Cricket-themed disc emojis */
const SYMBOLS = { X: '🔴', O: '⚪' };

/** How often the AI answers correctly by difficulty */
const AI_ACCURACY = { easy: 0.50, medium: 0.65, hard: 0.80, all: 0.60 };

/** Question timer in seconds (unchanged) */
const QUESTION_TIME = 15;

/** LocalStorage key — new key so old 3×3 data never conflicts */
const LS_KEY = 'cricFour_scores_v1';

/**
 * Mutable game state — reset each round via startNewRound().
 * board is a 1-D array: index = row * COLS + col.
 * Row 0 is the BOTTOM (gravity fills upward → visually row 5 is bottom-most).
 * We render row 5 first so the board looks correct top-to-bottom in the DOM.
 */
const state = {
  selectedGame: 'match',        // 'match' | 'cricfour'
  mode: 'two-player',           // 'two-player' | 'vs-computer' | 'online'
  playerSlot: null,             // 'X' | 'O' when mode is online
  difficulty: 'easy',
  questionTopic: 'all',
  challengeMode: 'mixed',       // 'mixed' | 'classic'
  powerupsEnabled: true,

  currentPlayer: 'X',
  board: Array(ROWS * COLS).fill(null),  // null | 'X' | 'O'

  names:  { X: 'Team A', O: 'Team B' },
  scores: { X: 0, O: 0, draws: 0 },
  round:  1,

  pendingCol:   null,            // column the player tapped
  questionPool: [],
  usedQuestions: new Set(),
  usedChallengeMap: {},          // { 'whoami_2': true, ... }
  recentChallengeTypes: [],
  timerInterval: null,
  timerRemaining: QUESTION_TIME,
  currentQuestion: null,
  currentChallengeRaw: null,
  awaitingAnswer: false,
  muted: false,
  gameOver: false,

  /* Power-up state */
  streaks:   { X: 0, O: 0 },   // consecutive streak points (+1/+2/+3)
  sixUsed:   { X: false, O: false },  // "Six!" one-shot per game
  drsLeft:   { X: 1, O: 1 },   // DRS reviews remaining

  /* Super Over state */
  superOver: false,
  superOverPhase: null,          // 'X-answer' | 'O-answer' | null
  superOverXCorrect: null,       // boolean | null (result for X in current SO round)

  /* Tracks last answer result for the Continue button */
  _lastAnswerCorrect: false,
  _lastAnswerTier: 'single',
  _isSuperOverTurn: false,
  _isDRSRetry: false,
};

/* ═══════════════════════════════════════════════════════════════
   2. SCREEN MANAGEMENT
═══════════════════════════════════════════════════════════════ */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    const show = s.id === id;
    s.classList.toggle('active', show);
    s.hidden = !show;
  });
}

/* ═══════════════════════════════════════════════════════════════
   3. HOME / SETUP
═══════════════════════════════════════════════════════════════ */

/** Difficulty buttons */
document.querySelectorAll('.diff-btn[data-diff]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn[data-diff]').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    state.difficulty = btn.dataset.diff;
  });
});

/** Question type buttons (Home + Rematch) */
function syncTopicButtons() {
  const label = (typeof TOPIC_LABELS !== 'undefined' && TOPIC_LABELS[state.questionTopic]) || 'All / Mixed';
  const homeBadge    = document.getElementById('homeTopicBadge');
  const rematchBadge = document.getElementById('rematchTopicBadge');
  if (homeBadge)    homeBadge.textContent    = label;
  if (rematchBadge) rematchBadge.textContent = label;

  document.querySelectorAll('.topic-btn[data-topic], .topic-btn[data-rematch-topic]').forEach(btn => {
    const val = btn.dataset.topic || btn.dataset.rematchTopic;
    const isActive = val === state.questionTopic;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

document.addEventListener('click', e => {
  const homeBtn = e.target.closest('.topic-btn[data-topic]');
  if (homeBtn) {
    state.questionTopic = homeBtn.dataset.topic;
    syncTopicButtons();
    return;
  }

  const rematchBtn = e.target.closest('.topic-btn[data-rematch-topic]');
  if (rematchBtn) {
    state.questionTopic = rematchBtn.dataset.rematchTopic;
    syncTopicButtons();
    const label = (typeof TOPIC_LABELS !== 'undefined' && TOPIC_LABELS[state.questionTopic]) || state.questionTopic;
    showToast(`Next round: ${label}`, 1800);
    if (state.mode === 'online' && window.MP?.setRematchTopic) {
      window.MP.setRematchTopic(state.questionTopic);
    }
  }
});

/** Challenges mode toggle (Mixed / Classic only) */
document.querySelectorAll('.diff-btn[data-challenge-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn[data-challenge-mode]').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    state.challengeMode = btn.dataset.challengeMode;
  });
});

/** Power-ups toggle */
document.querySelectorAll('.diff-btn[data-powerups]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn[data-powerups]').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    state.powerupsEnabled = btn.dataset.powerups === 'on';
  });
});

/** Game switcher (Quiz Match vs Cric Four) */
function syncGameSwitcher() {
  const isFour = state.selectedGame === 'cricfour';
  document.querySelectorAll('.game-tab-btn[data-game]').forEach(btn => {
    const active = btn.dataset.game === state.selectedGame;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('.cricfour-only').forEach(el => { el.hidden = !isFour; });
  const tag = document.getElementById('homeTagline');
  if (tag) {
    tag.textContent = isFour
      ? 'Answer the cricket question to release your spirit orb. Connect four to claim the glade.'
      : 'Short cricket match where trivia decides every ball.';
  }
}

document.querySelectorAll('.game-tab-btn[data-game]').forEach(btn => {
  btn.addEventListener('click', () => {
    state.selectedGame = btn.dataset.game;
    syncGameSwitcher();
  });
});

/** Fallback Play Online handler when multiplayer.js cannot load (e.g. file:// protocol) */
document.getElementById('playOnlineBtn')?.addEventListener('click', () => {
  if (window.MP) return;
  if (location.protocol === 'file:') {
    showToast('Online mode needs an http:// server (e.g. npx serve or GitHub Pages) — browsers block ES modules on file://.', 5000);
  } else {
    showToast('Online module failed to load. Check DevTools console or Firebase config.', 4000);
  }
});

/** Two-player mode */
document.getElementById('twoPlayerBtn').addEventListener('click', () => {
  state.mode = 'two-player';
  if (state.selectedGame === 'match' && window.QuizMatch?.UI) {
    window.QuizMatch.UI.openSetup('two-player');
    return;
  }
  document.getElementById('nameOLabel').textContent = 'Player 2 (Violet)';
  document.getElementById('nameO').placeholder = 'Team B';
  showScreen('setupScreen');
});

/** Vs-computer mode */
document.getElementById('vsComputerBtn').addEventListener('click', () => {
  state.mode = 'vs-computer';
  if (state.selectedGame === 'match' && window.QuizMatch?.UI) {
    window.QuizMatch.UI.openSetup('vs-computer');
    return;
  }
  document.getElementById('nameOLabel').textContent = 'Computer (Violet)';
  document.getElementById('nameO').placeholder = 'CPU';
  showScreen('setupScreen');
});

document.getElementById('backToHomeBtn').addEventListener('click', () => showScreen('homeScreen'));

/** Start match */
document.getElementById('startGameBtn').addEventListener('click', () => {
  const nameX = document.getElementById('nameX').value.trim() || 'Team A';
  const nameO = document.getElementById('nameO').value.trim() ||
                (state.mode === 'vs-computer' ? 'CPU' : 'Team B');

  state.names.X  = nameX;
  state.names.O  = nameO;
  state.scores   = { X: 0, O: 0, draws: 0 };
  state.round    = 1;

  loadScores();
  startNewRound();
  showScreen('gameScreen');
});

/* ═══════════════════════════════════════════════════════════════
   4. GAME INITIALISATION
═══════════════════════════════════════════════════════════════ */

function startNewRound() {
  state.board          = Array(ROWS * COLS).fill(null);
  state.currentPlayer  = 'X';
  state.gameOver       = false;
  state.superOver      = false;
  state.superOverPhase = null;
  state.superOverXCorrect = null;
  state.pendingCol     = null;
  state.awaitingAnswer = false;
  state.streaks        = { X: 0, O: 0 };
  state.sixUsed        = { X: false, O: false };
  state.drsLeft        = { X: 1, O: 1 };
  state.usedQuestions  = new Set();
  state.usedChallengeMap = {};
  state.recentChallengeTypes = [];
  state.questionPool   = buildPool();
  state._isDRSRetry    = false;
  state._isSuperOverTurn = false;

  updateScoreboard();
  buildBoardDOM();
  updateTurnIndicator();
  renderPowerupBadges();
}

/* ── Question pool helpers (identical API to Cric Tac Toe) ── */
function buildPool() {
  const questions = typeof getFilteredQuestions === 'function'
    ? getFilteredQuestions(state.difficulty, state.questionTopic)
    : getQuestionsByDifficulty(state.difficulty);
  if (questions.length === 0) return shuffleArray([...QUESTION_BANK]);
  return shuffleArray(questions);
}

function nextQuestion() {
  let idx = state.questionPool.findIndex((_, i) => !state.usedQuestions.has(i));
  if (idx === -1) {
    state.questionPool  = buildPool();
    state.usedQuestions = new Set();
    idx = 0;
  }
  state.usedQuestions.add(idx);
  return state.questionPool[idx];
}

/* ── Board helper: board index from (row, col) ─────────────── */
/** row 0 = top of display, row 5 = bottom of display (gravity) */
function idx(row, col) { return row * COLS + col; }

/**
 * Returns the lowest empty display-row in a column, or -1 if full.
 * Display row 5 is the bottom; we fill from bottom up.
 */
function lowestEmptyRow(col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (state.board[idx(r, col)] === null) return r;
  }
  return -1;
}

/** True if column has at least one empty slot */
function colAvailable(col) { return lowestEmptyRow(col) !== -1; }

/**
 * Display row of the bottom disc, or null if the column is empty.
 * Gravity packs every column from row 5 upward, so the bottom disc is row 5.
 */
function bottomFilledRow(col) {
  if (state.board[idx(ROWS - 1, col)] == null) return null;
  return ROWS - 1;
}

/* ── DOM: build the 6×7 grid and 7 column buttons ────────── */
function buildBoardDOM() {
  buildColButtons();
  buildCellGrid();
}

function buildColButtons() {
  const wrap = document.getElementById('colButtons');
  wrap.innerHTML = '';
  for (let c = 0; c < COLS; c++) {
    const btn = document.createElement('button');
    btn.className = 'col-btn';
    btn.dataset.col = c;
    btn.setAttribute('aria-label', `Drop disc in column ${c + 1}`);
    btn.textContent = '▼';

    btn.addEventListener('click',      () => handleColClick(c));
    btn.addEventListener('mouseenter', () => hoverColumn(c, true));
    btn.addEventListener('mouseleave', () => hoverColumn(c, false));
    btn.addEventListener('keydown',    e => handleColKeyboard(e, c));
    wrap.appendChild(btn);
  }
}

function buildCellGrid() {
  const board = document.getElementById('board');
  board.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.setAttribute('role',       'gridcell');
      cell.setAttribute('aria-rowindex', r + 1);
      cell.setAttribute('aria-colindex', c + 1);
      cell.setAttribute('aria-label', `Row ${r + 1}, Col ${c + 1}, empty`);
      cell.addEventListener('click', () => handleColClick(c));
      board.appendChild(cell);
    }
  }
}

/* ── Hover / keyboard preview ───────────────────────────────── */
function hoverColumn(col, entering) {
  const btn = document.querySelector(`.col-btn[data-col="${col}"]`);
  if (!btn || btn.disabled) return;
  btn.classList.toggle('hovered', entering);
  if (entering) btn.setAttribute('data-disc', SYMBOLS[state.currentPlayer]);
}

function handleColKeyboard(e, col) {
  const colBtns = [...document.querySelectorAll('.col-btn:not(:disabled)')];
  const myIdx   = colBtns.indexOf(document.querySelector(`.col-btn[data-col="${col}"]`));

  if (e.key === 'ArrowLeft' && myIdx > 0) {
    e.preventDefault();
    colBtns[myIdx - 1].focus();
  } else if (e.key === 'ArrowRight' && myIdx < colBtns.length - 1) {
    e.preventDefault();
    colBtns[myIdx + 1].focus();
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handleColClick(col);
  }
}

/* ═══════════════════════════════════════════════════════════════
   5. BOARD INTERACTION
═══════════════════════════════════════════════════════════════ */

function handleColClick(col) {
  if (state._sixSelecting)  return;
  if (state.gameOver)       return;
  if (state.awaitingAnswer) return;
  if (!colAvailable(col))   return;

  if (state.mode === 'online') {
    if (state.currentPlayer !== state.playerSlot) return;
    if (window.MP?.submitColumnChoice) window.MP.submitColumnChoice(col);
    return;
  }

  // In vs-computer mode, human is always X
  if (state.mode === 'vs-computer' && state.currentPlayer === 'O') return;

  state.pendingCol = col;
  openQuestionModal();
}

/* ═══════════════════════════════════════════════════════════════
   6. QUESTION MODAL  (same API as Cric Tac Toe)
═══════════════════════════════════════════════════════════════ */

function nextChallenge(forceClassic = false) {
  const mode = forceClassic ? 'classic' : state.challengeMode;
  const type = typeof pickChallengeType === 'function'
    ? pickChallengeType(state.difficulty, state.recentChallengeTypes, mode)
    : 'classic';

  state.recentChallengeTypes.push(type);
  if (state.recentChallengeTypes.length > 4) state.recentChallengeTypes.shift();

  const picked = pickChallengeQuestion(type, state.difficulty, state.questionTopic, state.usedChallengeMap);
  state.usedChallengeMap[picked.key] = true;
  if (Array.isArray(picked.extraKeys)) picked.extraKeys.forEach(k => { state.usedChallengeMap[k] = true; });
  return picked.raw;
}

function openQuestionModal(opts = {}) {
  state.awaitingAnswer = true;

  const raw = opts.questionOverride ?? nextChallenge(!!opts.forceClassic);
  state.currentChallengeRaw = raw;
  const prepared = prepareChallengePayload(raw);
  state.currentQuestion = prepared;

  const type = prepared.type || 'classic';
  const handler = window.ChallengeRegistry?.[type] || window.ChallengeRegistry?.classic;
  const meta = handler?.meta || { label: 'Classic', banner: 'CLASSIC!', duration: 15, iconSvg: '' };

  document.getElementById('modalCategory').textContent = prepared.category || meta.label;
  const diffEl = document.getElementById('modalDifficulty');
  const diff = prepared.difficulty || state.difficulty || 'easy';
  diffEl.textContent = diff.charAt(0).toUpperCase() + diff.slice(1);
  diffEl.className   = `modal-difficulty ${diff}`;

  const bannerEl = document.getElementById('challengeBanner');
  if (bannerEl) {
    document.getElementById('challengeBannerIco').innerHTML  = meta.iconSvg || '';
    document.getElementById('challengeBannerText').textContent = meta.banner;
    bannerEl.hidden = false;
  }

  const ctxEl = document.getElementById('modalContext');
  if (opts.contextLabel) {
    ctxEl.textContent = opts.contextLabel;
    ctxEl.hidden = false;
  } else {
    ctxEl.hidden = true;
  }

  const feedback = document.getElementById('modalFeedback');
  feedback.hidden = true;
  feedback.className = 'modal-feedback';
  document.getElementById('continueBtn').hidden = true;

  const modal = document.getElementById('questionModal');
  modal.hidden = false;
  modal.removeAttribute('hidden');

  const bodyEl = document.getElementById('challengeBody');
  handler.render(prepared, bodyEl, {
    onTick: (secs, total) => updateTimerDisplay(secs, total),
    onComplete: (res) => showChallengeFeedback(res)
  });
}

function updateTimerDisplay(secs, total = QUESTION_TIME) {
  const denom = total || QUESTION_TIME;
  const pct = Math.max(0, Math.min(100, (secs / denom) * 100));
  const bar = document.getElementById('timerBar');
  const cd  = document.getElementById('timerCountdown');
  bar.style.width = `${pct}%`;
  cd.textContent  = secs;
  const warn = secs <= Math.min(5, Math.ceil(denom * 0.35));
  bar.classList.toggle('warning', warn);
  cd.classList.toggle('warning', warn);
  document.getElementById('timerAriaBar').setAttribute('aria-valuemax', denom);
  document.getElementById('timerAriaBar').setAttribute('aria-valuenow', secs);
}

/* ═══════════════════════════════════════════════════════════════
   7. ANSWER HANDLING
═══════════════════════════════════════════════════════════════ */

function showChallengeFeedback(res) {
  const success  = !!res?.success;
  const tier     = res?.tier || 'single';
  const timeout  = !!res?.timeout;
  const tierName = window.ChallengeRegistry?.TIER_LABEL?.[tier] || 'Single';

  const feedbackEl = document.getElementById('modalFeedback');
  const textEl     = document.getElementById('feedbackText');
  const answerEl   = document.getElementById('correctAnswerText');

  if (success) {
    feedbackEl.className = 'modal-feedback correct';
    textEl.textContent   = tier === 'single' ? 'Howzat! — Single' : `Howzat! — ${tierName}`;
    answerEl.textContent = res?.detail?.clueNumber ? `Solved on clue ${res.detail.clueNumber}` : (res?.detail?.score ? `${res.detail.score}/3 correct` : '');
    document.querySelector('.modal-box').classList.add('flash-correct');
    playSound(tier === 'six' ? 'six' : 'bat');
    setTimeout(() => document.querySelector('.modal-box').classList.remove('flash-correct'), 500);
  } else {
    feedbackEl.className = 'modal-feedback wrong';
    textEl.textContent   = timeout ? 'Time out! Bowled out!' : 'Bowled out!';
    answerEl.textContent = res?.correctText ? `Correct answer: ${res.correctText}` : '';
    document.querySelector('.modal-box').classList.add('shake');
    setTimeout(() => document.querySelector('.modal-box').classList.remove('shake'), 500);
    playSound('wicket');
  }

  feedbackEl.hidden = false;
  document.getElementById('continueBtn').hidden = false;
  document.getElementById('continueBtn').focus();
  state._lastAnswerCorrect = success;
  state._lastAnswerTier    = tier;
}

/** Continue button handler */
document.getElementById('continueBtn').addEventListener('click', () => {
  closeModal();

  if (state._isSuperOverTurn) {
    applySuperOverAnswer(state._lastAnswerCorrect);
  } else {
    applyAnswerResult(state._lastAnswerCorrect, state._lastAnswerTier);
  }
});

function closeModal() {
  window.ChallengeRegistry?.classic?.stopTimer?.();
  clearInterval(state.timerInterval);
  document.getElementById('questionModal').hidden = true;
  state.awaitingAnswer = false;
}

/* ═══════════════════════════════════════════════════════════════
   7b. APPLY ANSWER RESULT (normal gameplay)
═══════════════════════════════════════════════════════════════ */

function applyAnswerResult(correct, tier = 'single') {
  const player = state.currentPlayer;
  const boost  = window.ChallengeRegistry?.TIER_STREAK?.[tier] ?? 1;

  /* ── Update streak ───────────────────────────── */
  if (correct) {
    state.streaks[player] += boost;
  } else {
    state.streaks[player] = 0;
  }
  state._isDRSRetry = false;

  if (correct) {
    // Drop disc into the pending column
    const row = lowestEmptyRow(state.pendingCol);
    if (row === -1) {
      // Column became full (shouldn't normally happen mid-turn)
      switchPlayer();
      triggerAIIfNeeded();
      return;
    }
    dropDisc(row, state.pendingCol, player, () => {
      // After animation completes:
      const winner = checkWinner();
      if (winner) { endGame(winner); return; }

      if (isBoardFull()) {
        startSuperOver();
        return;
      }

      // Check Six! power-up eligibility
      if (state.powerupsEnabled && state.streaks[player] >= 2 && !state.sixUsed[player]) {
        renderPowerupBadges(); // badge becomes active
      }

      switchPlayer();
      triggerAIIfNeeded();
    });
  } else {
    // Wrong answer — pass turn
    renderPowerupBadges();
    switchPlayer();
    triggerAIIfNeeded();
  }
}

/* ═══════════════════════════════════════════════════════════════
   8. BOARD LOGIC — GRAVITY, WIN DETECTION
═══════════════════════════════════════════════════════════════ */

/**
 * Place a disc in state.board, animate it, then call onComplete().
 * Uses CSS custom property --drop-from to calculate animation distance.
 */
function dropDisc(row, col, player, onComplete) {
  // Update state immediately
  state.board[idx(row, col)] = player;

  // Find the DOM cell
  const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
  if (!cell) { onComplete?.(); return; }

  cell.classList.add(`disc-${player}`);
  cell.setAttribute('aria-label', `Row ${row + 1}, Col ${col + 1}, ${state.names[player]}`);

  // Calculate drop distance from row 0 to the target row in px
  const cellSize = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cell-size')) || 48;
  const gap      = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cell-gap'))  || 5;
  const fromPx   = -((row + 1) * (cellSize + gap) + 20);

  cell.style.setProperty('--drop-from', `${fromPx}px`);
  // Faster for lower rows (gravity: further = faster up to 0.5s max)
  const dur = Math.min(0.18 + row * 0.05, 0.5);
  cell.style.setProperty('--drop-duration', `${dur}s`);
  cell.classList.add('dropping');

  // Disable column button if full
  if (!colAvailable(col)) {
    const btn = document.querySelector(`.col-btn[data-col="${col}"]`);
    if (btn) btn.disabled = true;
  }

  // Wait for animation then call onComplete
  setTimeout(() => {
    cell.classList.remove('dropping');
    onComplete?.();
  }, dur * 1000 + 50);
}

/**
 * Check the board for a 4-in-a-row winner.
 * @returns {'X'|'O'|null}
 */
function checkWinner() {
  const dirs = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal ↘
    [1, -1],  // diagonal ↙
  ];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const player = state.board[idx(r, c)];
      if (!player) continue;

      for (const [dr, dc] of dirs) {
        const line = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) break;
          if (state.board[idx(nr, nc)] !== player) break;
          line.push([nr, nc]);
        }
        if (line.length === 4) {
          highlightWinLine(line);
          return player;
        }
      }
    }
  }
  return null;
}

function highlightWinLine(coords) {
  coords.forEach(([r, c]) => {
    const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
    if (cell) cell.classList.add('win');
  });
}

function isBoardFull() {
  return state.board.every(cell => cell !== null);
}

/* ═══════════════════════════════════════════════════════════════
   9. CONNECT-4 AI
═══════════════════════════════════════════════════════════════ */

function triggerAIIfNeeded() {
  if (state.mode === 'vs-computer' && state.currentPlayer === 'O' && !state.gameOver && !state.superOver) {
    setTimeout(triggerAITurn, 700);
  }
}

function triggerAITurn() {
  if (state.gameOver || state.superOver) return;

  const col = chooseBestColumn();
  state.pendingCol = col;

  openQuestionModal();

  const type = state.currentQuestion?.type || 'classic';
  const handler = window.ChallengeRegistry?.[type] || window.ChallengeRegistry?.classic;
  const aiRes = handler.simulateAI(state.currentQuestion, state.difficulty);

  setTimeout(() => {
    if (!state.awaitingAnswer) return;
    handler.stopTimer?.();
    document.querySelectorAll('#questionModal button').forEach(b => {
      if (b.id !== 'continueBtn') b.disabled = true;
    });

    showChallengeFeedback({
      success: aiRes.success,
      tier: aiRes.tier || 'single',
      detail: aiRes.detail || {},
      correctText: window.ChallengeRegistry?.[type]?.getResult?.()?.correctText || ''
    });

    setTimeout(() => {
      closeModal();
      applyAnswerResult(aiRes.success, aiRes.tier || 'single');
    }, 1700);
  }, aiRes.delayMs || 1800);
}

/**
 * Choose the best column for the AI.
 * Priority: win → block → center columns → random available.
 */
function chooseBestColumn() {
  // 1. Win if possible
  const win = findWinningColumn('O');
  if (win !== null) return win;

  // 2. Block opponent's win
  const block = findWinningColumn('X');
  if (block !== null) return block;

  // 3. Prefer center columns (3, 2, 4, 1, 5, 0, 6)
  const centerPref = [3, 2, 4, 1, 5, 0, 6];
  for (const c of centerPref) {
    if (colAvailable(c)) return c;
  }

  // 4. Any available
  for (let c = 0; c < COLS; c++) {
    if (colAvailable(c)) return c;
  }
  return 0;
}

/**
 * Find a column where `player` would complete a 4-in-a-row.
 * Returns column index or null.
 */
function findWinningColumn(player) {
  for (let c = 0; c < COLS; c++) {
    if (!colAvailable(c)) continue;
    const r = lowestEmptyRow(c);
    // Temporarily place
    state.board[idx(r, c)] = player;
    const wins = checkWinnerLogicOnly(r, c, player);
    state.board[idx(r, c)] = null;
    if (wins) return c;
  }
  return null;
}

/** Pure logic win check for a single placed disc — no DOM side effects. */
function checkWinnerLogicOnly(row, col, player) {
  const dirs = [[0,1],[1,0],[1,1],[1,-1]];
  for (const [dr, dc] of dirs) {
    let count = 1;
    for (const sign of [1, -1]) {
      for (let k = 1; k < 4; k++) {
        const nr = row + dr * k * sign;
        const nc = col + dc * k * sign;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) break;
        if (state.board[idx(nr, nc)] !== player) break;
        count++;
      }
    }
    if (count >= 4) return true;
  }
  return false;
}

/* ═══════════════════════════════════════════════════════════════
   10. POWER-UPS
═══════════════════════════════════════════════════════════════ */

function renderPowerupBadges() {
  const wrap = document.getElementById('powerupBadges');
  wrap.innerHTML = '';

  if (!state.powerupsEnabled) return;

  const p = state.currentPlayer;

  // SIX! badge (remove one opponent disc from bottom of a column)
  const sixAvail = state.streaks[p] >= 2 && !state.sixUsed[p];
  const sixBadge = makeBadge(
    '🔥 Six!',
    sixAvail,
    state.sixUsed[p],
    'Use Six! power-up: answer 2 in a row earns removing 1 opponent disc',
    () => activateSix(p)
  );
  wrap.appendChild(sixBadge);

  // DRS badge (retry a wrong answer, once per game)
  const drsBadge = makeBadge(
    '📺 DRS',
    false,          // only usable after a wrong answer (handled inline)
    state.drsLeft[p] === 0,
    `Decision Review System: retry one question (${state.drsLeft[p]} left)`,
    null
  );
  drsBadge.id = 'drsBadge';
  drsBadge.title = `DRS reviews left: ${state.drsLeft[p]}`;
  wrap.appendChild(drsBadge);
}

function makeBadge(label, available, used, ariaLabel, onClick) {
  const b = document.createElement('span');
  b.className = `pu-badge ${used ? 'used' : available ? 'available' : ''}`;
  b.textContent = label;
  b.setAttribute('aria-label', ariaLabel);
  if (available && onClick) {
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.addEventListener('click', onClick);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } });
  }
  return b;
}

/**
 * SIX! power-up: remove the bottom disc of a chosen column from the opponent.
 * Prompts a column selection via a toast, then clicking any column button
 * that has an opponent disc at the bottom applies the removal.
 */
function activateSix(player) {
  if (state.sixUsed[player] || state.streaks[player] < 2) return;
  const opp = player === 'X' ? 'O' : 'X';

  showToast(`🔥 Six! Choose a column to remove ${state.names[opp]}'s bottom disc`, 4000);

  // Enter "six selection" mode: each column click removes bottom opponent disc
  state._sixSelecting = true;
  state._sixPlayer    = player;

  document.querySelectorAll('.col-btn').forEach(btn => {
    const c = parseInt(btn.dataset.col);
    const filledRow = bottomFilledRow(c);
    if (filledRow !== null && state.board[idx(filledRow, c)] === opp) {
      btn.classList.add('available');
      btn.disabled = false;
    }
  });

  // One-shot listener
  const handler = e => {
    const btn = e.target.closest('.col-btn');
    if (!btn) return;
    const c = parseInt(btn.dataset.col);
    if (!state._sixSelecting) return;

    const filledRow = bottomFilledRow(c);

    if (filledRow !== null && state.board[idx(filledRow, c)] === opp) {
      applySixRemoval(player, c, filledRow);
      document.getElementById('colButtons').removeEventListener('click', handler);
    }
  };
  document.getElementById('colButtons').addEventListener('click', handler);
}

function applySixRemoval(player, col, removedRow) {
  state._sixSelecting = false;
  state.sixUsed[player] = true;
  state.streaks[player] = 0; // reset streak after use

  // Shift all discs above the removed row down by one
  for (let r = removedRow; r > 0; r--) {
    state.board[idx(r, col)] = state.board[idx(r - 1, col)];
  }
  state.board[idx(0, col)] = null;

  // Re-render entire column in DOM
  for (let r = 0; r < ROWS; r++) {
    const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${col}"]`);
    if (!cell) continue;
    const p = state.board[idx(r, col)];
    cell.className = 'cell' + (p ? ` disc-${p}` : '');
    cell.setAttribute('aria-label', `Row ${r + 1}, Col ${col + 1}, ${p ? state.names[p] : 'empty'}`);
  }

  // Re-enable column button (space freed)
  const btn = document.querySelector(`.col-btn[data-col="${col}"]`);
  if (btn) btn.disabled = false;

  playSound('bat');
  showToast(`🔥 Six! Disc removed from column ${col + 1}!`);
  renderPowerupBadges();

  const winner = checkWinner();
  if (winner) endGame(winner);
}

/**
 * DRS: called from the Continue button when the last answer was wrong
 * and the player still has a DRS left. The player clicks the DRS badge
 * BEFORE clicking Continue on a wrong answer.
 *
 * Implementation: we intercept the Continue flow by checking a flag set
 * when the DRS badge is clicked.
 */
function attemptDRS() {
  const p = state.currentPlayer;
  if (state.drsLeft[p] <= 0) {
    showToast('No DRS reviews left!');
    return;
  }
  if (!state._lastAnswerCorrect) {
    state.drsLeft[p]--;
    state._isDRSRetry = true;
    closeModal();
    const retryRaw = state.currentChallengeRaw || state.currentQuestion;
    openQuestionModal({
      contextLabel: `DRS Review – Try again, ${state.names[p]}!`,
      questionOverride: retryRaw
    });
    renderPowerupBadges();
  }
}

// Wire DRS badge click (badge is dynamic — use event delegation)
document.getElementById('powerupBadges').addEventListener('click', e => {
  if (state.mode === 'online') return;
  if (e.target.closest('#drsBadge') && !state.awaitingAnswer && !state._lastAnswerCorrect) {
    attemptDRS();
  }
});

/* ═══════════════════════════════════════════════════════════════
   11. SUPER OVER TIEBREAKER
═══════════════════════════════════════════════════════════════ */

/**
 * Board filled with no winner → Super Over.
 * Players alternate answering; first player to answer correctly
 * while the other misses wins. Guarantees a result.
 */
function startSuperOver() {
  state.superOver = true;
  state.superOverXCorrect = null;
  state.superOverPhase    = 'X-answer';

  const overlay = document.getElementById('superOverOverlay');
  overlay.hidden = false;
  overlay.removeAttribute('hidden');
  document.getElementById('superOverSub').textContent  = 'Board is full — sudden death trivia!';
  document.getElementById('superOverTurn').textContent = `${state.names.X} answers first!`;

  // After a short pause, show X's question
  setTimeout(() => {
    overlay.hidden = true;
    runSuperOverQuestion('X');
  }, 2200);
}

function runSuperOverQuestion(player) {
  state.currentPlayer = player;
  updateTurnIndicator();
  state._isSuperOverTurn = true;

  const ctxLabel = `⚡ Super Over — ${state.names[player]}, answer to win!`;

  if (state.mode === 'vs-computer' && player === 'O') {
    // AI answers Super Over (classic question)
    openQuestionModal({ contextLabel: ctxLabel, forceClassic: true });
    const accuracy    = AI_ACCURACY[state.difficulty] ?? 0.60;
    const aiIsCorrect = Math.random() < accuracy;
    const delay       = 1600 + Math.random() * 900;

    setTimeout(() => {
      if (!state.awaitingAnswer) return;
      window.ChallengeRegistry?.classic?.stopTimer?.();
      document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
      showChallengeFeedback({ success: aiIsCorrect, tier: 'single', detail: {} });

      setTimeout(() => {
        closeModal();
        state._isSuperOverTurn = false;
        applySuperOverAnswer(aiIsCorrect);
      }, 1600);
    }, delay);
  } else {
    openQuestionModal({ contextLabel: ctxLabel, forceClassic: true });
  }
}

function applySuperOverAnswer(correct) {
  state._isSuperOverTurn = false;
  const phase = state.superOverPhase;

  if (phase === 'X-answer') {
    state.superOverXCorrect = correct;
    // Now O must answer
    state.superOverPhase = 'O-answer';

    if (!correct) {
      // X missed — O gets a chance; if O answers correctly, O wins
      const overlay = document.getElementById('superOverOverlay');
      overlay.hidden = false;
      overlay.removeAttribute('hidden');
      document.getElementById('superOverSub').textContent  = `${state.names.X} missed!`;
      document.getElementById('superOverTurn').textContent = `${state.names.O}, answer correctly to win!`;
      setTimeout(() => { overlay.hidden = true; runSuperOverQuestion('O'); }, 2000);
    } else {
      // X answered — O must also answer
      const overlay = document.getElementById('superOverOverlay');
      overlay.hidden = false;
      overlay.removeAttribute('hidden');
      document.getElementById('superOverSub').textContent  = `${state.names.X} answered!`;
      document.getElementById('superOverTurn').textContent = `${state.names.O}, can you match it?`;
      setTimeout(() => { overlay.hidden = true; runSuperOverQuestion('O'); }, 2000);
    }

  } else if (phase === 'O-answer') {
    const xGot = state.superOverXCorrect;
    const oGot = correct;

    if (xGot && !oGot) {
      endGame('X');   // X correct, O wrong → X wins
    } else if (!xGot && oGot) {
      endGame('O');   // X wrong, O correct → O wins
    } else {
      // Both correct or both wrong → next Super Over round
      state.superOverPhase    = 'X-answer';
      state.superOverXCorrect = null;

      const overlay = document.getElementById('superOverOverlay');
      overlay.hidden = false;
      overlay.removeAttribute('hidden');
      document.getElementById('superOverSub').textContent  = 'Still level! Another round!';
      document.getElementById('superOverTurn').textContent = `${state.names.X} goes first again!`;
      setTimeout(() => { overlay.hidden = true; runSuperOverQuestion('X'); }, 2200);
    }
  }
}

/* ═══════════════════════════════════════════════════════════════
   12. END GAME
═══════════════════════════════════════════════════════════════ */

function endGame(winner) {
  state.gameOver = true;
  clearInterval(state.timerInterval);
  document.getElementById('superOverOverlay').hidden = true;

  if (winner) {
    state.scores[winner]++;
    playSound('bat');
    document.getElementById('resultTrophy').classList.remove('is-draw');
    document.getElementById('resultHeading').textContent = `${state.names[winner]} wins!`;
    document.getElementById('resultSub').textContent     =
      state.superOver
        ? 'Super Over winner — Howzat!'
        : winner === 'X'
          ? 'Howzat! Brilliant cricket!'
          : 'Bowled em out!';
  } else {
    // This path is no longer reachable with Super Over, but kept for safety
    state.scores.draws++;
    playSound('crowd');
    document.getElementById('resultTrophy').classList.add('is-draw');
    document.getElementById('resultHeading').textContent = "It's a Draw!";
    document.getElementById('resultSub').textContent     = 'What a closely fought match!';
  }

  saveScores();
  updateFinalScoreboard();
  syncTopicButtons();
  setTimeout(() => showScreen('endScreen'), 900);
}

function updateFinalScoreboard() {
  document.getElementById('finalNameX').textContent  = state.names.X;
  document.getElementById('finalNameO').textContent  = state.names.O;
  document.getElementById('finalScoreX').textContent = state.scores.X;
  document.getElementById('finalScoreO').textContent = state.scores.O;
  document.getElementById('finalDraws').textContent  = state.scores.draws;
}

/** Play Again — online rematch is handled by multiplayer.js */
document.getElementById('playAgainBtn').addEventListener('click', () => {
  if (state.mode === 'online') return;
  state.round++;
  startNewRound();
  showScreen('gameScreen');
});

/** Home from end */
document.getElementById('homeFromEndBtn').addEventListener('click', () => showScreen('homeScreen'));

/** Share result */
document.getElementById('shareResultBtn').addEventListener('click', () => {
  const summary = buildShareText();
  navigator.clipboard.writeText(summary)
    .then(() => showToast('📋 Result copied to clipboard!'))
    .catch(() => showToast('Copy: ' + summary));
});

function buildShareText() {
  const { X, O, draws } = state.scores;
  const { names }       = state;
  const diff            = state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1);
  const mode            = state.mode === 'two-player' ? '2 Players' : 'Vs Computer';
  return [
    `🏏 Cric Four — Round ${state.round} Results`,
    `Mode: ${mode} | Difficulty: ${diff}`,
    `🔴 ${names.X}: ${X} wins`,
    `⚪ ${names.O}: ${O} wins`,
    `🤝 Draws: ${draws}`,
    'Play at: just open index.html!'
  ].join('\n');
}

/* ═══════════════════════════════════════════════════════════════
   13. SOUND ENGINE (unchanged from Cric Tac Toe)
═══════════════════════════════════════════════════════════════ */

let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playSound(name) {
  if (state.muted) return;
  try {
    const ctx = getAudioCtx();
    switch (name) {
      case 'bat': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.6, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.2);
        break;
      }
      case 'wicket': {
        const bufSize = ctx.sampleRate * 0.3;
        const buffer  = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data    = buffer.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
        const src  = ctx.createBufferSource();
        const flt  = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        flt.type = 'bandpass'; flt.frequency.value = 800;
        src.buffer = buffer;
        src.connect(flt); flt.connect(gain); gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        src.start();
        break;
      }
      case 'six': {
        [330, 440, 554, 659].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const t0 = ctx.currentTime + i * 0.055;
          gain.gain.setValueAtTime(0, t0);
          gain.gain.linearRampToValueAtTime(0.22, t0 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.25);
          osc.start(t0);
          osc.stop(t0 + 0.28);
        });
        break;
      }
      case 'powerplay': {
        [392, 523].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const t0 = ctx.currentTime + i * 0.07;
          gain.gain.setValueAtTime(0, t0);
          gain.gain.linearRampToValueAtTime(0.22, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
          osc.start(t0); osc.stop(t0 + 0.25);
        });
        break;
      }
      case 'freehit': {
        [523, 659, 784].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.type = 'sine';
          osc.frequency.value = freq;
          const t0 = ctx.currentTime + i * 0.05;
          gain.gain.setValueAtTime(0, t0);
          gain.gain.linearRampToValueAtTime(0.2, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
          osc.start(t0); osc.stop(t0 + 0.24);
        });
        break;
      }
      case 'crowd': {
        [220, 277, 330].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.type = 'sine'; osc.frequency.value = freq;
          gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.04);
          gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + i * 0.04 + 0.15);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
          osc.start(ctx.currentTime + i * 0.04);
          osc.stop(ctx.currentTime + 0.75);
        });
        break;
      }
    }
  } catch (_) {}
}

document.getElementById('muteBtn').addEventListener('click', () => {
  state.muted = !state.muted;
  const btn = document.getElementById('muteBtn');
  btn.classList.toggle('muted', state.muted);
  btn.setAttribute('aria-label', state.muted ? 'Unmute sounds' : 'Mute sounds');
});

/* ═══════════════════════════════════════════════════════════════
   14. LOCALSTORAGE (new key — no conflict with old 3×3 game)
═══════════════════════════════════════════════════════════════ */

function saveScores() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({
      names: state.names, scores: state.scores, round: state.round
    }));
  } catch (_) {}
}

function loadScores() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.names?.X === state.names.X && data.names?.O === state.names.O) {
      state.scores = data.scores ?? state.scores;
      state.round  = (data.round  ?? 0) + 1;
    }
  } catch (_) {}
}

/* ═══════════════════════════════════════════════════════════════
   15. UI UTILITIES
═══════════════════════════════════════════════════════════════ */

function updateScoreboard() {
  document.getElementById('nameDisplayX').textContent = state.names.X;
  document.getElementById('nameDisplayO').textContent = state.names.O;
  document.getElementById('scoreX').textContent       = state.scores.X;
  document.getElementById('scoreO').textContent       = state.scores.O;
  document.getElementById('drawCount').textContent    = state.scores.draws;
  document.getElementById('roundNum').textContent     = state.round;
  const online = state.mode === 'online';
  document.getElementById('scoreLeft').dataset.you  = String(online && state.playerSlot === 'X');
  document.getElementById('scoreRight').dataset.you = String(online && state.playerSlot === 'O');
}

function switchPlayer() {
  state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
  updateTurnIndicator();
  renderPowerupBadges();
  // Update hover previews
  document.querySelectorAll('.col-btn.hovered').forEach(btn => {
    btn.setAttribute('data-disc', SYMBOLS[state.currentPlayer]);
  });
}

function updateTurnIndicator() {
  const player = state.currentPlayer;
  const icon = document.getElementById('turnIcon');
  icon.textContent = '';
  icon.className = `ball ball-${player}`;
  document.getElementById('boardWrapper').dataset.turn = player;
  document.getElementById('scoreLeft').classList.toggle('is-turn', player === 'X');
  document.getElementById('scoreRight').classList.toggle('is-turn', player === 'O');
  document.getElementById('turnText').textContent = `${state.names[player]}'s turn`;

  const indicator = document.getElementById('turnIndicator');
  indicator.classList.remove('highlight');
  void indicator.offsetWidth; // force reflow
  indicator.classList.add('highlight');
}

function showToast(msg, duration = 2500) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ═══════════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════════ */

document.querySelectorAll('.screen').forEach(s => {
  s.hidden = true;
  s.classList.remove('active');
});
syncGameSwitcher();
showScreen('homeScreen');
window.addEventListener('DOMContentLoaded', () => { window.QuizMatch?.UI?.init?.(); });

/* ═══════════════════════════════════════════════════════════════
   16. ONLINE BRIDGE — functions multiplayer.js calls via window.CF
═══════════════════════════════════════════════════════════════ */

/**
 * Open the question modal from a question already stored in the room.
 * `remainingSecs` is the server-time budget left. Callbacks replace the
 * local answer/timeout flow so the room write is the source of truth.
 */
function openModalFromData(question, remainingSecs, handlers = {}) {
  state.awaitingAnswer = true;
  state.currentQuestion = question;
  state._onlineHandlers = handlers;

  const type = question.type || 'classic';
  const handler = window.ChallengeRegistry?.[type] || window.ChallengeRegistry?.classic;
  const meta = handler?.meta || { label: 'Classic', banner: 'CLASSIC!', duration: 15, iconSvg: '' };

  document.getElementById('modalCategory').textContent = question.category || meta.label;
  const diffEl = document.getElementById('modalDifficulty');
  const diff = question.difficulty || 'easy';
  diffEl.textContent = diff.charAt(0).toUpperCase() + diff.slice(1);
  diffEl.className   = `modal-difficulty ${diff}`;

  const bannerEl = document.getElementById('challengeBanner');
  if (bannerEl) {
    document.getElementById('challengeBannerIco').innerHTML  = meta.iconSvg || '';
    document.getElementById('challengeBannerText').textContent = meta.banner;
    bannerEl.hidden = false;
  }

  const ctxEl = document.getElementById('modalContext');
  if (handlers.contextLabel) {
    ctxEl.textContent = handlers.contextLabel;
    ctxEl.hidden = false;
  } else {
    ctxEl.hidden = true;
  }

  const feedback = document.getElementById('modalFeedback');
  feedback.hidden = true;
  feedback.className = 'modal-feedback';
  document.getElementById('continueBtn').hidden = true;

  const modal = document.getElementById('questionModal');
  modal.hidden = false;
  modal.removeAttribute('hidden');

  const bodyEl = document.getElementById('challengeBody');
  handler.render(question, bodyEl, {
    initialRemaining: remainingSecs,
    onProgress: handlers.onProgress,
    onTick: (secs, total) => updateTimerDisplay(secs, total),
    onComplete: (res) => {
      state.awaitingAnswer = false;
      if (res?.timeout && handlers.onTimeout) {
        handlers.onTimeout(res);
      } else {
        handlers.onResult?.(res);
      }
    }
  });
}

/** Enable column buttons for the local online player; full columns stay closed. */
function updateColButtonStates() {
  const online = state.mode === 'online';
  const myTurn = !online || state.currentPlayer === state.playerSlot;
  document.querySelectorAll('.col-btn').forEach(btn => {
    const col = parseInt(btn.dataset.col, 10);
    if (state._sixSelecting) {
      btn.disabled = !btn.classList.contains('available');
      return;
    }
    btn.disabled = !colAvailable(col) || state.gameOver || state.awaitingAnswer || !myTurn;
  });
}

/** Six! badge for the online seat. Choosing a column writes through MP.submitSixPowerup. */
function renderPowerupBadges_online() {
  const wrap = document.getElementById('powerupBadges');
  if (!wrap) return;
  wrap.innerHTML = '';
  if (!state.powerupsEnabled) return;

  const p = state.playerSlot;
  if (!p || state.currentPlayer !== p) return;

  const sixAvail = (state.streaks[p] || 0) >= 2 && !state.sixUsed[p];
  wrap.appendChild(makeBadge(
    '🔥 Six!',
    sixAvail,
    !!state.sixUsed[p],
    'Use Six! power-up: answer 2 in a row earns removing 1 opponent disc',
    () => activateSixOnline(p)
  ));
}

function activateSixOnline(player) {
  if (state.sixUsed[player] || (state.streaks[player] || 0) < 2) return;
  if (state.awaitingAnswer || state.gameOver) return;
  const opp = player === 'X' ? 'O' : 'X';

  state._sixSelecting = true;
  state._sixPlayer = player;
  showToast(`🔥 Six! Choose a column to remove ${state.names[opp]}'s bottom disc`, 4000);

  document.querySelectorAll('.col-btn').forEach(btn => {
    const c = parseInt(btn.dataset.col, 10);
    const filledRow = bottomFilledRow(c);
    const ok = filledRow !== null && state.board[idx(filledRow, c)] === opp;
    btn.classList.toggle('available', ok);
    btn.disabled = !ok;
  });

  const colWrap = document.getElementById('colButtons');
  const handler = e => {
    const btn = e.target.closest('.col-btn');
    if (!btn || !state._sixSelecting) return;
    const c = parseInt(btn.dataset.col, 10);
    const filledRow = bottomFilledRow(c);
    if (filledRow === null || state.board[idx(filledRow, c)] !== opp) return;

    state._sixSelecting = false;
    document.querySelectorAll('.col-btn').forEach(b => b.classList.remove('available'));
    colWrap.removeEventListener('click', handler);
    window.MP?.submitSixPowerup(c);
  };
  colWrap.addEventListener('click', handler);
}

/** Paint a room onto the local board and mark this client as an online seat. */
function startOnlineRound(roomData, playerSlot) {
  const data = roomData || {};
  state.mode = 'online';
  state.playerSlot = playerSlot;
  state.difficulty = data.difficulty || state.difficulty;
  state.questionTopic = data.questionTopic || 'all';
  syncTopicButtons();
  state.powerupsEnabled = data.powerups !== false;
  state.names.X = data.hostName || 'Host';
  state.names.O = data.guestName || 'Guest';
  state.scores = { X: 0, O: 0, draws: 0, ...(data.scores || {}) };
  state.currentPlayer = data.currentPlayer || 'X';
  state.board = Array(ROWS * COLS).fill(null);
  state.gameOver = false;
  state.superOver = data.status === 'superover';
  state.awaitingAnswer = false;
  state._sixSelecting = false;
  state.pendingCol = data.pendingCol ?? null;
  if (data.powerupState) {
    state.streaks = { X: 0, O: 0, ...data.powerupState.streaks };
    state.sixUsed = { X: false, O: false, ...data.powerupState.sixUsed };
    state.drsLeft = { X: 1, O: 1, ...data.powerupState.drsLeft };
  }

  buildBoardDOM();
  updateScoreboard();
  updateTurnIndicator();
  updateColButtonStates();
  renderPowerupBadges_online();
}

window.CF = {
  state,
  showScreen,
  updateTurnIndicator,
  updateScoreboard,
  updateFinalScoreboard,
  updateColButtonStates,
  renderPowerupBadges_online,
  syncTopicButtons,
  openModalFromData,
  playSound,
  showToast,
  startOnlineRound
};