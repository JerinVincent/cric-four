/**
 * multiplayer.js — Cric Four Online Multiplayer
 *
 * Responsibilities:
 *  - Firebase Anonymous Auth
 *  - Room creation / joining / lobby
 *  - Writing moves to the Realtime Database
 *  - Listening for DB changes and driving script.js rendering functions
 *  - Presence / disconnect detection
 *  - Reconnection and state restoration on page refresh
 *  - Rematch flow
 *
 * This module is loaded as a classic <script> tag AFTER script.js so it
 * can call the game-logic functions that script.js exposes on window.CF.*
 *
 * ⚠️  KNOWN LIMITATION (client-side answer checking):
 * The question bank lives in questions.js (client-side). A technical player
 * could read answers in DevTools. This is intentional for this casual version.
 * To harden it, move `checkAnswerOnline()` to a Cloud Function and have clients
 * submit their answer index; the function validates and writes the result.
 * The answer-checking is isolated to `checkAnswerOnline()` below.
 */

import { initializeApp }         from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged }
                                 from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getDatabase, ref, set, get, update, push,
  onValue, onDisconnect, serverTimestamp, remove, runTransaction
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { firebaseConfig } from './firebase-config.js';

/* ═══════════════════════════════════════════════════════════════
   FIREBASE INIT (guarded so UI listeners always attach)
═══════════════════════════════════════════════════════════════ */

const isFirebaseConfigured = Boolean(
  firebaseConfig?.apiKey &&
  !firebaseConfig.apiKey.includes('YOUR_') &&
  firebaseConfig.databaseURL &&
  !firebaseConfig.databaseURL.includes('YOUR_')
);

let app = null, auth = null, db = null;
try {
  app  = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db   = getDatabase(app);
} catch (err) {
  console.warn('Firebase init deferred/failed:', err);
}

/** Room code persisted so a refresh can rejoin the same match. */
const ROOM_LS_KEY = 'cricFour_onlineRoom';

/**
 * Firebase `.info/serverTimeOffset` is (serverTime - localTime) in ms.
 * Question deadlines use Date.now() + offset so both clients share one clock.
 */
let serverTimeOffset = 0;
if (db) {
  try {
    onValue(ref(db, '.info/serverTimeOffset'), snap => {
      const offset = snap.val();
      serverTimeOffset = typeof offset === 'number' ? offset : 0;
    });
  } catch (_) {}
}

function serverNow() {
  return Date.now() + serverTimeOffset;
}

/* ═══════════════════════════════════════════════════════════════
   MODULE STATE
═══════════════════════════════════════════════════════════════ */

const mp = {
  uid:          null,       // anonymous auth UID
  roomCode:     null,       // 6-char room code
  role:         null,       // 'host' | 'guest'
  playerSlot:   null,       // 'X' (host=red) | 'O' (guest=white)
  roomRef:      null,       // DB ref for rooms/{code}
  listeners:    [],         // { ref, unsub } pairs to detach on leave
  disconnectTimeout: null,  // forfeit timer handle
  columnSubmitted: false,   // column choice written; question not on screen yet
  awaitingOnlineAnswer: false,  // question modal is open
  answerInFlight: false,    // answer write started; flag stays set until it finishes
  lastShownResultId: null,  // lastAnswerResult.id already toasted
  superOverPostScheduled: false,
  currentMoveCount: 0,      // local move counter, matched against DB
  pendingQuestion: null,    // question object pending DB write
  pendingJoinCode: null,    // room awaiting the guest's name
  leaving: false,           // this client is leaving; ignore its own abandon write
};

/* ═══════════════════════════════════════════════════════════════
   PUBLIC API — called from index.html UI handlers (wired below)
═══════════════════════════════════════════════════════════════ */

/** Sign in anonymously, then boot the lobby UI. */
async function initOnlineMode() {
  if (!isFirebaseConfigured || !auth) {
    showOnlineError('Paste your Firebase config into firebase-config.js to play online.');
    updateConnectionStatus('offline');
    return;
  }
  updateConnectionStatus('connecting');
  try {
    await signInAnonymously(auth);
    // onAuthStateChanged will fire and pick up from here
  } catch (e) {
    showOnlineError('Could not connect to Firebase. Check your internet connection.');
    updateConnectionStatus('offline');
  }
}

/** Create a new room as host. */
async function createRoom(displayName, difficulty, powerupsOn, questionTopic = 'all', challengeMode = 'mixed', game = 'cricfour', overs = 2) {
  if (!mp.uid) return;
  const code    = generateRoomCode();
  const roomRef = ref(db, `rooms/${code}`);

  const isMatch = game === 'match';
  const roomData = {
    hostUid:    mp.uid,
    guestUid:   null,
    hostName:   displayName || 'Host',
    guestName:  null,
    createdAt:  Date.now(),
    game:       isMatch ? 'match' : 'cricfour',
    matchSettings: isMatch ? { overs, difficulty } : null,
    matchState:    isMatch ? createInitialOnlineMatchState(overs, difficulty) : null,
    difficulty,
    questionTopic,
    challengeMode,
    powerups:   powerupsOn,
    recentChallengeTypes: [],
    challengeProgress: null,
    status:     'waiting',
    board:      Object.fromEntries(Array(42).fill(null).map((_, i) => [i, null])),
    currentPlayer: 'X',
    moveCount:   0,
    scores:      { X: 0, O: 0, draws: 0 },
    currentQuestion: null,
    questionStartTime: null,
    lastAnswerResult: null,
    powerupState: {
      streaks:  { X: 0, O: 0 },
      sixUsed:  { X: false, O: false },
      drsLeft:  { X: 1, O: 1 }
    },
    superOver: {
      active: false, phase: null, xCorrect: null,
      question: null, questionStartTime: null
    },
    rematch: { hostWants: false, guestWants: false, round: 1 },
    usedQuestionIndices: {}
  };

  await set(roomRef, roomData);
  mp.roomCode   = code;
  mp.role       = 'host';
  mp.playerSlot = 'X';
  mp.roomRef    = roomRef;
  rememberRoom(code);

  setupPresence();
  attachRoomListeners();
  showLobbyScreen(code, 'host', displayName);
}

/** Join an existing room as guest. Without a name, opens the name screen instead of claiming a seat. */
async function joinRoom(code, displayName) {
  if (!mp.uid) { joinFail('Not signed in yet. Please wait.'); return; }
  const cleanCode = normalizeRoomCode(code);
  if (!cleanCode) { joinFail('Enter a room code first.'); return; }
  const roomRef = ref(db, `rooms/${cleanCode}`);

  let snap;
  try { snap = await get(roomRef); }
  catch (_) { joinFail('Could not reach the room. Check your connection.'); return; }

  if (!snap.exists()) {
    if (savedRoomCode() === cleanCode) forgetRoom();
    joinFail('Room not found. Check the code and try again.');
    return;
  }
  const data = snap.val();

  // Host refresh and guest refresh both land here: never claim a second seat.
  if (data.hostUid === mp.uid || (data.guestUid && data.guestUid === mp.uid)) {
    await rejoinRoom(cleanCode, data);
    return;
  }

  if (data.status !== 'waiting') {
    if (data.status === 'finished' || data.status === 'abandoned') joinFail('That room has already finished.');
    else if (data.guestUid) joinFail('Room is full. Ask the host to create a new room.');
    else joinFail('Room is not accepting players right now.');
    return;
  }
  if ((Date.now() - data.createdAt) > 86_400_000) {
    joinFail('Room has expired (over 24 hours old).');
    return;
  }

  // A new player must tell us who they are before taking a seat.
  const name = (displayName || '').trim().slice(0, 16);
  if (!name) { openJoinName(cleanCode, data); return; }
  rememberName(name);

  let claim;
  try {
    claim = await runTransaction(roomRef, current => {
      if (!current) return current;
      if (current.status !== 'waiting' || current.guestUid) return;
      if (current.hostUid === mp.uid) return;
      return { ...current, guestUid: mp.uid, guestName: name, status: 'playing' };
    });
  } catch (_) { joinFail('Could not join. Check your connection and try again.'); return; }

  const claimed = claim.committed ? claim.snapshot.val() : null;
  if (!claimed || claimed.guestUid !== mp.uid) {
    joinFail('Could not join. The room may be full.');
    return;
  }

  mp.roomCode   = cleanCode;
  mp.role       = 'guest';
  mp.playerSlot = 'O';
  mp.roomRef    = roomRef;
  rememberRoom(cleanCode);
  clearRoomParam();

  setupPresence();
  attachRoomListeners();
  showLobbyScreen(cleanCode, 'guest', name);
}

/** Silent restore after a refresh: only re-enter rooms this browser already belongs to. */
async function tryRejoin(code) {
  try {
    const snap = await get(ref(db, `rooms/${code}`));
    const d = snap.val();
    const mine = d && (d.hostUid === mp.uid || d.guestUid === mp.uid);
    if (!mine || d.status === 'abandoned') { forgetRoom(); return; }
    await rejoinRoom(code, d);
  } catch (_) {}
}

/** Rejoin a room mid-game (page refresh). */
async function rejoinRoom(code, data) {
  mp.roomCode   = code;
  mp.roomRef    = ref(db, `rooms/${code}`);
  mp.role       = data.hostUid === mp.uid ? 'host' : 'guest';
  mp.playerSlot = mp.role === 'host' ? 'X' : 'O';
  rememberRoom(code);

  setupPresence();
  attachRoomListeners();

  const myName = mp.role === 'host' ? (data.hostName || 'Host') : (data.guestName || 'Guest');
  if (data.status === 'waiting') {
    showLobbyScreen(code, mp.role, myName);
  } else if (data.status === 'playing' || data.status === 'superover' || data.status === 'finished') {
    if (data.game === 'match') {
      enterOnlineMatch(data);
    } else {
      CF.startOnlineRound(data, mp.playerSlot);
      CF.showScreen('gameScreen');
      setupLeaveButton();
    }
  }

  showToastFromMP('Reconnected to your game!');
}

/** Submit a column choice (active player only). */
async function submitColumnChoice(col) {
  if (!mp.roomRef) return;
  // columnSubmitted = choice in flight; awaitingOnlineAnswer = modal already open.
  if (mp.columnSubmitted || mp.awaitingOnlineAnswer) return;

  const snap = await get(mp.roomRef);
  const data  = snap.val();

  if (data.currentPlayer !== mp.playerSlot) return; // not your turn
  if (data.status !== 'playing') return;
  if (!colAvailable_online(col, boardFromDB(data.board))) return;

  mp.columnSubmitted = true;

  // Choose the challenge once and store shuffled payload in DB so both clients see identical order
  const picked = pickOnlineChallenge(data, false);
  mp.pendingQuestion = picked.payload;

  const recent = Array.isArray(data.recentChallengeTypes) ? [...data.recentChallengeTypes] : [];
  recent.push(picked.payload.type || 'classic');
  if (recent.length > 4) recent.shift();

  const qJson = JSON.stringify(picked.payload);
  const updates = {
    currentQuestion:      qJson,
    questionStartTime:    serverNow(),
    pendingCol:           col,
    challengeProgress:    null,
    recentChallengeTypes: recent,
    [`usedQuestionIndices/${picked.key}`]: true
  };
  if (Array.isArray(picked.extraKeys)) {
    picked.extraKeys.forEach(k => { updates[`usedQuestionIndices/${k}`] = true; });
  }

  try {
    await update(mp.roomRef, updates);
  } catch (e) {
    mp.columnSubmitted = false;
    throw e;
  }
}

/** Submit challenge result (active player only). */
async function submitChallengeResult(res) {
  if (!mp.roomRef) return;
  if (!mp.awaitingOnlineAnswer || mp.answerInFlight) return;

  mp.answerInFlight = true;
  try {
    await writeChallengeResult(res);
  } finally {
    mp.answerInFlight = false;
    mp.awaitingOnlineAnswer = false;
    mp.columnSubmitted = false;
  }
}

/** Submit a timeout (active player's timer fires). */
async function submitTimeout(res) {
  if (!mp.roomRef) return;
  if (!mp.awaitingOnlineAnswer || mp.answerInFlight) return;
  mp.answerInFlight = true;
  try {
    await writeChallengeResult({ ...(res || {}), success: false, timeout: true });
  } finally {
    mp.answerInFlight = false;
    mp.awaitingOnlineAnswer = false;
    mp.columnSubmitted = false;
  }
}

async function submitChallengeProgress(prog) {
  if (!mp.roomRef) return;
  try {
    await update(mp.roomRef, { challengeProgress: prog });
  } catch (_) {}
}

async function writeChallengeResult(res) {
  const snap  = await get(mp.roomRef);
  const data  = snap.val();
  const board = boardFromDB(data.board);
  const player = data.currentPlayer;
  const col    = data.pendingCol;

  const success = !!(res?.success);
  const timeout = !!(res?.timeout);
  const tier    = res?.tier || 'single';
  const boost   = window.ChallengeRegistry?.TIER_STREAK?.[tier] ?? 1;

  let qType = res?.type || 'classic';
  try {
    const asked = JSON.parse(data.currentQuestion);
    if (asked?.type) qType = asked.type;
  } catch (_) {}

  // Build updated power-up state
  const pu = data.powerupState || { streaks:{X:0,O:0}, sixUsed:{X:false,O:false}, drsLeft:{X:1,O:1} };
  if (success) {
    pu.streaks[player] = (pu.streaks[player] || 0) + boost;
  } else {
    pu.streaks[player] = 0;
  }

  const updates = {
    lastAnswerResult: {
      id: makeResultId(),
      player,
      type: qType,
      success,
      correct: success,
      timeout,
      tier,
      detail: res?.detail ? JSON.stringify(res.detail) : '',
      moveCount: data.moveCount
    },
    lastCorrectAnswer: success ? null : (res?.correctText || ''),
    powerupState:      pu,
    currentQuestion:   null,
    questionStartTime: null,
    pendingCol:        null,
    challengeProgress: null
  };

  if (success) {
    // Apply disc drop to board
    const row = lowestEmptyRow_online(col, board);
    if (row !== -1) {
      board[row * 7 + col] = player;

      // Convert board array back to object for Firebase
      const boardObj = {};
      board.forEach((v, i) => { boardObj[i] = v; });
      updates.board = boardObj;

      if (!finishIfWon(updates, data, board)) {
        if (board.every(c => c !== null)) {
          updates.status = 'superover';
          updates.superOver = {
            active: true, phase: 'X-answer', xCorrect: null,
            question: null, questionStartTime: null, winner: null
          };
          updates.winLine = null;
        } else {
          updates.currentPlayer = player === 'X' ? 'O' : 'X';
          updates.moveCount = (data.moveCount || 0) + 1;
        }
      }
    }
  } else {
    // Wrong/timeout — pass turn
    updates.currentPlayer = player === 'X' ? 'O' : 'X';
    updates.moveCount = (data.moveCount || 0) + 1;
  }

  await update(mp.roomRef, updates);
}

/** Super Over: the player named by superOver.phase submits their answer. */
async function submitSuperOverAnswer(selectedIndex) {
  if (!mp.roomRef) return;
  if (!mp.awaitingOnlineAnswer || mp.answerInFlight) return;

  mp.answerInFlight = true;
  try {
    const snap  = await get(mp.roomRef);
    const data  = snap.val();
    const so    = data.superOver;
    if (!so?.question) return;
    const answering = playerForSuperOverPhase(so.phase);
    if (answering !== mp.playerSlot) return;

    const qData = JSON.parse(so.question);
    const correct = selectedIndex === qData.answerIdx;
    let correctText = '';
    try { correctText = qData.options?.[qData.answerIdx] || ''; } catch (_) {}

    const updates = {
      'superOver/question': null,
      'superOver/questionStartTime': null,
      lastCorrectAnswer: correct ? null : correctText
    };

    if (so.phase === 'X-answer') {
      updates['superOver/xCorrect'] = correct;
      updates['superOver/phase']    = 'O-answer';
    } else {
      // O has answered — resolve
      const xGot = so.xCorrect;
      const oGot = correct;
      if (xGot && !oGot) {
        Object.assign(updates, buildEndUpdates(data, 'X'));
      } else if (!xGot && oGot) {
        Object.assign(updates, buildEndUpdates(data, 'O'));
      } else {
        // Tie — another SO round
        updates['superOver/phase']    = 'X-answer';
        updates['superOver/xCorrect'] = null;
      }
    }

    await update(mp.roomRef, updates);
  } finally {
    mp.answerInFlight = false;
    mp.awaitingOnlineAnswer = false;
    mp.columnSubmitted = false;
  }
}

function buildEndUpdates(data, winner) {
  const scores = nextScores(data, winner);
  return {
    status: 'finished',
    winner,
    scores,
    'superOver/active': false,
    'superOver/winner': winner
  };
}

function nextScores(data, winner) {
  const scores = { X: 0, O: 0, draws: 0, ...(data.scores || {}) };
  scores[winner] = (Number(scores[winner]) || 0) + 1;
  scores.X = Number(scores.X) || 0;
  scores.O = Number(scores.O) || 0;
  scores.draws = Number(scores.draws) || 0;
  return scores;
}

/** Write finish fields when `board` contains four in a row. Returns true if it did. */
function finishIfWon(updates, data, board) {
  const win = checkWinner_online(board);
  if (!win) return false;
  updates.status = 'finished';
  updates.winner = win.player;
  updates.winLine = win.line;
  updates.scores = nextScores(data, win.player);
  return true;
}

/** Use Six! power-up: 2-answer streak removes the opponent's bottom disc. */
async function submitSixPowerup(col) {
  if (!mp.roomRef) return;
  if (mp.awaitingOnlineAnswer || mp.columnSubmitted) return;

  const snap  = await get(mp.roomRef);
  const data  = snap.val();
  if (!data || data.status !== 'playing') return;
  if (data.powerups === false) return;

  const player = data.currentPlayer;
  if (player !== mp.playerSlot) return;

  const pu = data.powerupState || { streaks:{X:0,O:0}, sixUsed:{X:false,O:false}, drsLeft:{X:1,O:1} };
  if ((pu.streaks?.[player] || 0) < 2) return;
  if (pu.sixUsed?.[player]) return;

  const opp   = player === 'X' ? 'O' : 'X';
  const board = boardFromDB(data.board);
  const filledRow = bottomFilledRow_online(col, board);
  if (filledRow === null || board[filledRow * 7 + col] !== opp) return;

  // Drop every disc above the removed bottom disc down one row.
  for (let r = filledRow; r > 0; r--) {
    board[r * 7 + col] = board[(r - 1) * 7 + col];
  }
  board[col] = null; // top row cleared

  const boardObj = {};
  board.forEach((v, i) => { boardObj[i] = v; });

  pu.sixUsed[player] = true;
  pu.streaks[player] = 0;

  const updates = { board: boardObj, powerupState: pu, winLine: null };
  finishIfWon(updates, data, board);

  await update(mp.roomRef, updates);
}

/** Request a rematch. */
async function requestRematch() {
  if (!mp.roomRef) return;
  const field = mp.role === 'host' ? 'rematch/hostWants' : 'rematch/guestWants';
  await update(mp.roomRef, { [field]: true });
}

/** Update next-round question type before rematch starts. */
async function setRematchTopic(topic) {
  if (!mp.roomRef) return;
  await update(mp.roomRef, { 'rematch/questionTopic': topic || 'all' });
}

/** Leave room (with confirmation from caller). */
async function leaveRoom() {
  if (!mp.roomRef) return;
  clearDisconnectTimeout();
  mp.leaving = true;
  await update(mp.roomRef, { status: 'abandoned' });
  detachAllListeners();
  mp.roomRef   = null;
  mp.roomCode  = null;
  mp.role      = null;
  mp.playerSlot = null;
  mp.columnSubmitted = false;
  mp.awaitingOnlineAnswer = false;
  mp.answerInFlight = false;
  mp.superOverPostScheduled = false;
  forgetRoom();
  mp.leaving = false;
  updateConnectionStatus('offline');
  CF.showScreen('homeScreen');
}

/* ═══════════════════════════════════════════════════════════════
   ROOM LISTENERS — drive the UI from DB changes
═══════════════════════════════════════════════════════════════ */

function attachRoomListeners() {
  const unsub = onValue(mp.roomRef, snap => {
    if (!snap.exists()) {
      showOnlineError('Room was deleted.');
      return;
    }
    renderFromDB(snap.val());
  }, err => {
    console.error('Room listener error:', err);
    updateConnectionStatus('offline');
  });

  mp.listeners.push({ unsub });
}

function detachAllListeners() {
  mp.listeners.forEach(l => l.unsub?.());
  mp.listeners = [];
}

/** Master renderer — called every time the DB snapshot changes. */
function renderFromDB(data) {
  updateConnectionStatus('connected');
  if (mp.leaving) return;
  if (data.game === 'match') {
    if (data.status === 'waiting') return;
    renderMatchFromDB(data);
    return;
  }
  mp.currentMoveCount = data.moveCount || 0;
  CF.state.round = data.rematch?.round || 1;

  // Rematch accepted: bring both players back to the board.
  if ((data.status === 'playing' || data.status === 'superover') &&
      document.getElementById('endScreen').classList.contains('active')) {
    const again = document.getElementById('playAgainBtn');
    again.disabled = false;
    again.textContent = 'Play again';
    CF.startOnlineRound(data, mp.playerSlot);
    CF.showScreen('gameScreen');
  }

  // Sync local game state from DB
  const board = boardFromDB(data.board);
  CF.state.board          = board;
  CF.state.currentPlayer  = data.currentPlayer || 'X';
  CF.state.names.X        = data.hostName  || 'Host';
  CF.state.names.O        = data.guestName || 'Guest';
  CF.state.scores         = { ...{ X: 0, O: 0, draws: 0 }, ...(data.scores || {}) };
  CF.state.powerupsEnabled = data.powerups !== false;
  CF.state.questionTopic  = data.rematch?.questionTopic || data.questionTopic || 'all';

  if (data.powerupState) {
    CF.state.streaks  = { ...data.powerupState.streaks };
    CF.state.sixUsed  = { ...data.powerupState.sixUsed };
    CF.state.drsLeft  = { ...data.powerupState.drsLeft };
  }

  if (data.status === 'playing' || data.status === 'superover') {
    CF.state.gameOver = false;
    CF.state.superOver = data.status === 'superover';
  }

  /* ── Render board cells ──────────────────────────────────── */
  renderBoardFromState(board, data);

  /* ── Handle disconnects ─────────────────────────────────── */
  handlePresenceChange(data);

  /* ── Status-based routing ───────────────────────────────── */
  if (data.status === 'finished') {
    handleFinished(data);
    return;
  }

  if (data.status === 'abandoned') {
    showOnlineError('The other player left the game.', true);
    return;
  }

  /* ── Super Over ─────────────────────────────────────────── */
  if (data.status === 'superover') {
    handleSuperOverDB(data);
    return;
  }

  /* ── Active question ────────────────────────────────────── */
  if (data.currentQuestion && data.questionStartTime) {
    handleActiveQuestion(data);
    return;
  }

  /* ── Normal idle state ───────────────────────────────────── */
  if (data.lastAnswerResult) {
    handleAnswerResult(data);
  }

  /* ── Update turn indicator ───────────────────────────────── */
  if (CF.state.currentPlayer === mp.playerSlot) {
    document.getElementById('waitingForOpponent')?.remove();
    CF.updateTurnIndicator();
    CF.renderPowerupBadges_online();
  } else {
    showWaitingOverlay(data);
  }

  CF.updateScoreboard();
  CF.updateColButtonStates();
}

function renderBoardFromState(board, data) {
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
      if (!cell) continue;
      const player = board[r * 7 + c];
      cell.className = 'cell' + (player ? ` disc-${player}` : '');
      cell.setAttribute('aria-label',
        `Row ${r + 1}, Col ${c + 1}, ${player ? CF.state.names[player] : 'empty'}`);
    }
  }

  // Highlight the saved win line for both players
  const winLine = normalizeWinLine(data.winLine);
  if (winLine) {
    winLine.forEach(([r, c]) => {
      const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
      if (cell) cell.classList.add('win');
    });
  }
}

function handleActiveQuestion(data, opts = {}) {
  const isMyTurn  = data.currentPlayer === mp.playerSlot;
  const qData     = JSON.parse(data.currentQuestion);
  const type      = qData.type || 'classic';
  const duration  = window.ChallengeRegistry?.META?.[type]?.duration || 15;
  const elapsed   = Math.floor((serverNow() - data.questionStartTime) / 1000);
  const remaining = Math.max(0, duration - elapsed);
  const superOver = !!opts.superOver;

  if (remaining <= 0 && isMyTurn && !mp.awaitingOnlineAnswer) {
    mp.awaitingOnlineAnswer = true;
    mp.columnSubmitted = false;
    if (superOver) submitSuperOverAnswer(-1);
    else submitTimeout();
    return;
  }

  if (isMyTurn && !mp.awaitingOnlineAnswer) {
    mp.awaitingOnlineAnswer = true;
    mp.columnSubmitted = false;
    openOnlineQuestionModal(qData, remaining, data.pendingCol, superOver);
  } else if (!isMyTurn) {
    showOpponentAnsweringView(data, qData, remaining);
  }
}

function openOnlineQuestionModal(qData, remaining, col, superOver) {
  CF.state.awaitingAnswer = true;
  CF.state.pendingCol = col;
  CF.state.currentQuestion = qData;

  CF.openModalFromData(qData, remaining, {
    contextLabel: superOver ? 'Super Over' : '',
    onProgress: (prog) => { if (!superOver) submitChallengeProgress(prog); },
    onResult: (res) => {
      if (superOver) {
        const idx = res?.detail?.selectedIndex ?? (res?.success ? qData.answerIdx : -1);
        submitSuperOverAnswer(idx);
      } else {
        submitChallengeResult(res);
      }
    },
    onTimeout: (res) => superOver ? submitSuperOverAnswer(-1) : submitTimeout(res)
  });
}

function showOpponentAnsweringView(data, qData, remaining) {
  let el = document.getElementById('opponentAnsweringBanner');
  if (!el) {
    el = document.createElement('div');
    el.id = 'opponentAnsweringBanner';
    el.className = 'opponent-answering-banner';
    document.getElementById('gameScreen').appendChild(el);
  }
  const type = qData.type || 'classic';
  const handler = window.ChallengeRegistry?.[type] || window.ChallengeRegistry?.classic;

  function paint(secs) {
    if (handler?.renderOpponentView) {
      handler.renderOpponentView(data, el, secs);
    } else {
      const opp = mp.playerSlot === 'X' ? CF.state.names.O : CF.state.names.X;
      el.innerHTML = `<div class="oab-inner"><p class="oab-text"><strong>${opp}</strong> is answering…</p><div class="oab-timer">${secs}s</div></div>`;
    }
  }

  let secs = remaining;
  paint(secs);
  clearInterval(el._timerInterval);
  el._timerInterval = setInterval(() => {
    secs = Math.max(0, secs - 1);
    paint(secs);
    if (secs <= 0) clearInterval(el._timerInterval);
  }, 1000);
}

function handleAnswerResult(data) {
  const res = data.lastAnswerResult;
  if (!res?.id) return;
  if (res.id === mp.lastShownResultId) return;
  mp.lastShownResultId = res.id;

  document.getElementById('opponentAnsweringBanner')?.remove();
  clearOnlineModal();

  const ok = res.success ?? res.correct;
  const tier = res.tier || 'single';
  const tierLabel = window.ChallengeRegistry?.TIER_LABEL?.[tier] || 'Single';

  if (ok) {
    CF.playSound(tier === 'six' ? 'six' : 'bat');
    showToastFromMP(tier === 'single' ? 'Howzat! Disc dropped!' : `Howzat! ${tierLabel} — Disc dropped!`);
  } else {
    CF.playSound('wicket');
    const correctText = data.lastCorrectAnswer || '';
    showToastFromMP(res.timeout
      ? `${CF.state.names[res.player]} timed out! Turn passes.`
      : `Bowled out! Turn passes. ${correctText ? 'Answer: ' + correctText : ''}`
    , 3000);
  }
}

function playerForSuperOverPhase(phase) {
  if (phase === 'X-answer') return 'X';
  if (phase === 'O-answer') return 'O';
  return null;
}

function handleSuperOverDB(data) {
  const so = data.superOver || {};
  document.getElementById('opponentAnsweringBanner')?.remove();
  const answering = playerForSuperOverPhase(so.phase);

  if (!so.question) {
    showSuperOverAnnouncement(data, answering);
    return;
  }

  mp.superOverPostScheduled = false;
  const overlay = document.getElementById('superOverOverlay');
  if (overlay) overlay.hidden = true;
  handleActiveQuestion({
    ...data,
    currentPlayer: answering,
    currentQuestion: so.question,
    questionStartTime: so.questionStartTime
  }, { superOver: true });
}

function showSuperOverAnnouncement(data, answering) {
  const overlay = document.getElementById('superOverOverlay');
  overlay.hidden = false;
  overlay.removeAttribute('hidden');
  const phase = data.superOver?.phase;
  document.getElementById('superOverSub').textContent  = 'Board is full — sudden death trivia!';
  document.getElementById('superOverTurn').textContent =
    phase === 'X-answer'
      ? `${CF.state.names.X} answers first!`
      : phase === 'O-answer' && data.superOver?.xCorrect === false
        ? `${CF.state.names.O}, answer correctly to win!`
        : `${CF.state.names.O}, can you match it?`;

  const iAmAnswering = answering === mp.playerSlot && !data.superOver?.question;
  if (iAmAnswering && !mp.superOverPostScheduled) {
    // Only the player whose phase it is posts the question.
    mp.superOverPostScheduled = true;
    setTimeout(async () => {
      overlay.hidden = true;
      try {
        const fresh = (await get(mp.roomRef)).val();
        if (!fresh || fresh.status !== 'superover') return;
        if (fresh.superOver?.question) return;
        if (playerForSuperOverPhase(fresh.superOver?.phase) !== mp.playerSlot) return;
        const q = pickOnlineQuestion(fresh);
        const qJson = JSON.stringify({
          question: q.question, options: q.options,
          answerIdx: q.shuffledAnswerIndex,
          difficulty: q.difficulty, category: q.category,
          origIdx: q.origPoolIdx
        });
        await update(mp.roomRef, {
          'superOver/question': qJson,
          'superOver/questionStartTime': serverNow(),
          [`usedQuestionIndices/${q.origPoolIdx}`]: true
        });
      } finally {
        mp.superOverPostScheduled = false;
      }
    }, 2200);
  } else if (!iAmAnswering) {
    setTimeout(() => { overlay.hidden = true; }, 2200);
  }
}

function handleFinished(data) {
  document.getElementById('opponentAnsweringBanner')?.remove();
  clearOnlineModal();

  const firstShow = !CF.state.gameOver;
  CF.state.gameOver = true;
  CF.state.scores   = { X: 0, O: 0, draws: 0, ...(data.scores || {}) };
  const winner = data.winner;
  const viaSuperOver = !!(data.superOver?.winner || (data.status === 'finished' && data.superOver?.active));

  document.getElementById('resultTrophy').classList.toggle('is-draw', !winner);
  document.getElementById('resultHeading').textContent = winner ? `${CF.state.names[winner]} wins!` : "It's a Draw!";
  document.getElementById('resultSub').textContent     = winner
    ? (viaSuperOver ? 'Super Over winner — Howzat!' : 'Howzat! Brilliant cricket!')
    : 'What a closely fought match!';

  CF.updateFinalScoreboard();
  CF.state.questionTopic = data.rematch?.questionTopic || data.questionTopic || 'all';
  CF.syncTopicButtons?.();

  // Show rematch button on end screen
  document.getElementById('playAgainBtn').textContent = 'Request Rematch';
  document.getElementById('playAgainBtn').onclick     = requestRematch;

  // Watch rematch
  watchRematch(data);

  if (firstShow) setTimeout(() => CF.showScreen('endScreen'), 900);
}

function watchRematch(data) {
  const btn = document.getElementById('playAgainBtn');
  const mine   = mp.role === 'host' ? data.rematch?.hostWants  : data.rematch?.guestWants;
  const theirs = mp.role === 'host' ? data.rematch?.guestWants : data.rematch?.hostWants;
  btn.disabled = !!mine;
  btn.textContent = mine ? 'Waiting for opponent…' : theirs ? 'Accept rematch' : 'Request rematch';
  if (data.rematch?.hostWants && data.rematch?.guestWants) {
    // Both agreed — reset for new round
    if (mp.role === 'host') resetRoomForRematch(data);
  }
}

async function resetRoomForRematch(data) {
  const nextFirst = data.currentPlayer === 'X' ? 'O' : 'X';
  const board = Object.fromEntries(Array(42).fill(null).map((_, i) => [i, null]));
  const nextTopic = data.rematch?.questionTopic || data.questionTopic || 'all';
  await update(mp.roomRef, {
    board, currentPlayer: nextFirst,
    status: 'playing', winner: null,
    questionTopic: nextTopic,
    moveCount: (data.moveCount || 0) + 1,
    currentQuestion: null, questionStartTime: null, pendingCol: null,
    lastAnswerResult: null,
    lastCorrectAnswer: null,
    winLine: null,
    powerupState: { streaks:{X:0,O:0}, sixUsed:{X:false,O:false}, drsLeft:{X:1,O:1} },
    superOver: { active:false, phase:null, xCorrect:null, question:null, questionStartTime:null, winner:null },
    'rematch/hostWants': false, 'rematch/guestWants': false,
    'rematch/questionTopic': null,
    'rematch/round': (data.rematch?.round || 1) + 1,
    usedQuestionIndices: {}
  });
}

/* ═══════════════════════════════════════════════════════════════
   PRESENCE / DISCONNECT
═══════════════════════════════════════════════════════════════ */

function setupPresence() {
  const presenceRef = ref(db, `rooms/${mp.roomCode}/presence/${mp.role}`);
  const connRef     = ref(db, '.info/connected');

  onValue(connRef, snap => {
    if (!snap.val()) {
      updateConnectionStatus('offline');
      return;
    }
    updateConnectionStatus('connected');

    // Write online = true; on disconnect write false + lastSeen
    update(presenceRef, { online: true, lastSeen: Date.now() });
    onDisconnect(presenceRef).update({ online: false, lastSeen: serverTimestamp() });
  });
}

function handlePresenceChange(data) {
  const oppRole = mp.role === 'host' ? 'guest' : 'host';
  const oppPres = data.presence?.[oppRole];

  if (!oppPres) return;

  if (!oppPres.online) {
    if (!mp.disconnectTimeout) {
      showDisconnectBanner(true);
      mp.disconnectTimeout = setTimeout(() => {
        // Forfeit: remaining player wins
        update(mp.roomRef, { status: 'finished', winner: mp.playerSlot });
        clearDisconnectTimeout();
      }, 30_000);
    }
  } else {
    clearDisconnectTimeout();
    hideDisconnectBanner();
  }
}

function clearDisconnectTimeout() {
  if (mp.disconnectTimeout) { clearTimeout(mp.disconnectTimeout); mp.disconnectTimeout = null; }
}

function showDisconnectBanner(countdown) {
  let el = document.getElementById('disconnectBanner');
  if (!el) {
    el = document.createElement('div');
    el.id = 'disconnectBanner';
    el.className = 'disconnect-banner';
    document.body.appendChild(el);
  }
  let secs = 30;
  el.innerHTML = `⚠️ Opponent disconnected. Waiting ${secs}s before awarding forfeit…`;
  el._interval = setInterval(() => {
    secs--;
    el.innerHTML = `⚠️ Opponent disconnected. Waiting ${Math.max(0, secs)}s before awarding forfeit…`;
    if (secs <= 0) clearInterval(el._interval);
  }, 1000);
}

function hideDisconnectBanner() {
  const el = document.getElementById('disconnectBanner');
  if (el) { clearInterval(el._interval); el.remove(); }
}

/* ═══════════════════════════════════════════════════════════════
   LOBBY UI HELPERS
═══════════════════════════════════════════════════════════════ */

function showLobbyScreen(code, role, name) {
  CF.showScreen('onlineLobbyScreen');
  const $id = id => document.getElementById(id);
  $id('lobbyRoomCode').textContent = code;
  $id('lobbyInviteLink').value = `${location.origin}${location.pathname}?room=${code}`;
  $id('invitePanel').hidden = role !== 'host';
  $id('lobbyStartBtn').hidden = true;
  $id('seatHostName').textContent  = role === 'host' ? name : '…';
  $id('seatHostTag').textContent   = role === 'host' ? 'You' : '';
  $id('seatGuestName').textContent = role === 'guest' ? name : 'Waiting for a player…';
  $id('seatGuestTag').textContent  = role === 'guest' ? 'You' : '';
  $id('seatGuest').classList.toggle('waiting', role === 'host');
  $id('lobbyWaitMsg').textContent  = role === 'host' ? 'Send the code or link to your opponent.' : 'Joined. Starting…';

  let started = false, latest = null, unsub = null;
  unsub = onValue(ref(db, `rooms/${code}`), snap => {
    const d = snap.val();
    if (!d) return;
    latest = d;
    if (d.hostName) $id('seatHostName').textContent = d.hostName;
    if (d.guestName) {
      $id('seatGuestName').textContent = d.guestName;
      $id('seatGuest').classList.remove('waiting');
      if (role === 'host') $id('lobbyWaitMsg').textContent = `${d.guestName} joined. Starting…`;
    }
    if (d.status === 'playing' && !started) {
      started = true;
      setTimeout(() => {
        unsub?.();
        if (latest?.game === 'match') {
          enterOnlineMatch(latest);
        } else {
          CF.startOnlineRound(latest, mp.playerSlot);
          CF.showScreen('gameScreen');
          setupLeaveButton();
        }
      }, role === 'host' ? 1400 : 700);
    }
  });
  mp.listeners.push({ unsub: () => unsub?.() });
}

function setupLeaveButton() {
  let btn = document.getElementById('leaveOnlineBtn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'leaveOnlineBtn';
    btn.className = 'btn-ghost leave-btn';
    btn.textContent = '🚪 Leave game';
    document.getElementById('gameScreen').appendChild(btn);
  }
  btn.onclick = () => {
    if (confirm('Leave the game? Your opponent will win by forfeit.')) leaveRoom();
  };
}

/* ═══════════════════════════════════════════════════════════════
   QUESTION SELECTION (client-side — see file header re: security)
═══════════════════════════════════════════════════════════════ */

function pickOnlineChallenge(data, forceClassic = false) {
  const usedDB  = data.usedQuestionIndices || {};
  const topic   = data.questionTopic || 'all';
  const mode    = forceClassic ? 'classic' : (data.challengeMode || 'mixed');
  const recent  = Array.isArray(data.recentChallengeTypes) ? data.recentChallengeTypes : [];
  const type    = typeof pickChallengeType === 'function'
    ? pickChallengeType(data.difficulty, recent, mode)
    : 'classic';

  const picked = pickChallengeQuestion(type, data.difficulty, topic, usedDB);
  const payload = prepareChallengePayload(picked.raw);
  return { payload, key: picked.key, extraKeys: picked.extraKeys };
}

function pickOnlineQuestion(data) {
  return pickOnlineChallenge(data, true).payload;
}

/* ═══════════════════════════════════════════════════════════════
   BOARD HELPERS (pure — no DOM)
═══════════════════════════════════════════════════════════════ */

function boardFromDB(boardObj) {
  const arr = Array(42).fill(null);
  if (!boardObj) return arr;
  Object.entries(boardObj).forEach(([k, v]) => { arr[parseInt(k)] = v; });
  return arr;
}

function lowestEmptyRow_online(col, board) {
  for (let r = 5; r >= 0; r--) {
    if (board[r * 7 + col] === null) return r;
  }
  return -1;
}

/** Bottom disc row, or null when the column is empty. Packed columns sit on row 5. */
function bottomFilledRow_online(col, board) {
  if (board[5 * 7 + col] == null) return null;
  return 5;
}

function normalizeWinLine(winLine) {
  if (!winLine) return null;
  const rows = Array.isArray(winLine) ? winLine : Object.values(winLine);
  return rows.map(pair => {
    const coords = Array.isArray(pair) ? pair : Object.values(pair || {});
    return [Number(coords[0]), Number(coords[1])];
  }).filter(([r, c]) => Number.isInteger(r) && Number.isInteger(c));
}

function colAvailable_online(col, board) {
  return lowestEmptyRow_online(col, board) !== -1;
}

function checkWinner_online(board) {
  const dirs = [[0,1],[1,0],[1,1],[1,-1]];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      const player = board[r * 7 + c];
      if (!player) continue;
      for (const [dr, dc] of dirs) {
        const line = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k, nc = c + dc * k;
          if (nr < 0 || nr >= 6 || nc < 0 || nc >= 7) break;
          if (board[nr * 7 + nc] !== player) break;
          line.push([nr, nc]);
        }
        if (line.length === 4) return { player, line };
      }
    }
  }
  return null;
}

/* ═══════════════════════════════════════════════════════════════
   ROOM CODE GENERATION
═══════════════════════════════════════════════════════════════ */

function generateRoomCode() {
  // Avoid visually confusing chars: 0, O, 1, I, L
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/* ═══════════════════════════════════════════════════════════════
   CONNECTION STATUS INDICATOR
═══════════════════════════════════════════════════════════════ */

function updateConnectionStatus(status) {
  const el = document.getElementById('connStatus');
  if (!el) return;
  el.className = `conn-status conn-${status}`;
  el.textContent = status === 'connected'    ? '🟢 Online'
                 : status === 'connecting'   ? '🟡 Connecting…'
                 : '🔴 Offline';
}

/* ═══════════════════════════════════════════════════════════════
   MISC HELPERS
═══════════════════════════════════════════════════════════════ */

function showWaitingOverlay(data) {
  const opp = mp.playerSlot === 'X' ? CF.state.names.O : CF.state.names.X;
  let el = document.getElementById('waitingForOpponent');
  if (!el) {
    el = document.createElement('div');
    el.id = 'waitingForOpponent';
    el.className = 'waiting-pill';
    document.getElementById('turnIndicator').insertAdjacentElement('afterend', el);
  }
  el.textContent = `⏳ Waiting for ${opp}…`;
}

function clearOnlineModal() {
  const modal = document.getElementById('questionModal');
  if (modal) modal.hidden = true;
  if (CF?.state) CF.state.awaitingAnswer = false;
  // awaitingOnlineAnswer stays true until the answer write's finally runs.
  document.getElementById('opponentAnsweringBanner')?.remove();
}

function showOnlineError(msg, persistent = false) {
  showToastFromMP(`⚠️ ${msg}`, persistent ? 8000 : 4000);
}

function showToastFromMP(msg, duration = 2500) {
  if (typeof CF?.showToast === 'function') CF.showToast(msg, duration);
}

/* ═══════════════════════════════════════════════════════════════
   AUTO-JOIN FROM URL PARAM
═══════════════════════════════════════════════════════════════ */

function roomFromURL() {
  const code = new URLSearchParams(location.search).get('room');
  return code ? normalizeRoomCode(code) : null;
}

function clearRoomParam() {
  try {
    const u = new URL(location.href);
    if (u.searchParams.has('room')) { u.searchParams.delete('room'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  } catch (_) {}
}

/** Accepts "abc123" or a full invite link; returns an upper-case code with only valid characters. */
function normalizeRoomCode(raw) {
  let s = String(raw || '').trim();
  const fromLink = s.match(/[?&]room=([^&#\s]+)/i);
  if (fromLink) s = fromLink[1];
  return s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

const NAME_LS_KEY = 'cricFour_playerName';
function rememberName(n) { try { localStorage.setItem(NAME_LS_KEY, n); } catch (_) {} }
function savedName() { try { return localStorage.getItem(NAME_LS_KEY) || ''; } catch (_) { return ''; } }

/* ── Join flow: the guest always lands on a name screen ─────── */
function joinFail(msg) {
  const screen = document.getElementById('joinNameScreen');
  if (screen?.classList.contains('active')) {
    const err = document.getElementById('joinNameError');
    err.textContent = msg; err.hidden = false;
    document.getElementById('joinConfirmBtn').disabled = false;
  } else showOnlineError(msg);
}

/** Show the name screen immediately (before auth finishes) so invite links never feel stuck. */
function showJoinPending(code) {
  mp.pendingJoinCode = code;
  document.getElementById('joinNameCode').textContent = code;
  document.getElementById('joinHostLine').textContent = 'Looking up room…';
  document.getElementById('joinNameError').hidden = true;
  document.getElementById('joinConfirmBtn').disabled = true;
  const input = document.getElementById('joinNameInput');
  if (!input.value) input.value = savedName();
  CF.showScreen('joinNameScreen');
}

function openJoinName(code, data) {
  showJoinPending(code);
  document.getElementById('joinHostLine').textContent = `${data.hostName || 'The host'} is waiting for you.`;
  document.getElementById('joinConfirmBtn').disabled = false;
  const input = document.getElementById('joinNameInput');
  input.focus(); input.select();
}

function rememberRoom(code) {
  try { localStorage.setItem(ROOM_LS_KEY, code); } catch (_) {}
}

function forgetRoom() {
  try { localStorage.removeItem(ROOM_LS_KEY); } catch (_) {}
}

function savedRoomCode() {
  try { return localStorage.getItem(ROOM_LS_KEY) || null; } catch (_) { return null; }
}

function makeResultId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ═══════════════════════════════════════════════════════════════
   AUTH STATE OBSERVER — wires everything together
═══════════════════════════════════════════════════════════════ */

if (auth) {
  onAuthStateChanged(auth, user => {
    if (user) {
      mp.uid = user.uid;
      updateConnectionStatus('connected');
      const urlCode = roomFromURL();
      if (!mp.roomRef) {
        if (urlCode) joinRoom(urlCode);
        else if (savedRoomCode()) tryRejoin(savedRoomCode());
      }
    } else {
      mp.uid = null;
      updateConnectionStatus('offline');
    }
  });
}

/* ═══════════════════════════════════════════════════════════════
   EXPORT PUBLIC API onto window.MP so script.js / HTML can call it
═══════════════════════════════════════════════════════════════ */

window.MP = {
  initOnlineMode,
  createRoom,
  joinRoom,
  submitColumnChoice,
  submitChallengeResult,
  submitAnswer: submitChallengeResult,
  submitTimeout,
  submitSuperOverAnswer,
  submitSixPowerup,
  requestRematch,
  setRematchTopic,
  leaveRoom,
  get uid() { return mp.uid; },
  get role() { return mp.role; },
  get playerSlot() { return mp.playerSlot; },
  get roomCode()   { return mp.roomCode; }
};


/* ═══════════════════════════════════════════════════════════════
   UI WIRING — connects the home / online screens to the functions above
═══════════════════════════════════════════════════════════════ */

const $ = id => document.getElementById(id);
const nameInput = () => ($('onlineName').value.trim()).slice(0, 16);

let onlineMatchOvers = 2;
document.querySelectorAll('.overs-btn[data-online-overs]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.overs-btn[data-online-overs]').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    onlineMatchOvers = parseInt(btn.dataset.onlineOvers, 10) || 2;
  });
});

$('playOnlineBtn').addEventListener('click', async () => {
  const isMatch = CF.state.selectedGame === 'match';
  const matchSettingsEl = $('onlineMatchSettings');
  if (matchSettingsEl) matchSettingsEl.hidden = !isMatch;
  CF.showScreen('onlineSetupScreen');
  showTab('create');
  if (!mp.uid) await initOnlineMode();
});

$('onlineName').value = savedName();

function showTab(which) {
  const create = which === 'create';
  $('createPanel').hidden = !create;
  $('joinRoomSection').hidden = create;
  $('tabCreate').classList.toggle('active', create);
  $('tabJoin').classList.toggle('active', !create);
  $('tabCreate').setAttribute('aria-selected', String(create));
  $('tabJoin').setAttribute('aria-selected', String(!create));
  (create ? $('onlineName') : $('joinRoomCodeInput')).focus();
}
$('tabCreate').addEventListener('click', () => showTab('create'));
$('tabJoin').addEventListener('click', () => showTab('join'));

function submitCreate() {
  const name = nameInput();
  const err = $('createError');
  if (!name) { err.textContent = 'Enter your name to create a room.'; err.hidden = false; $('onlineName').focus(); return; }
  err.hidden = true;
  if (!mp.uid) { showOnlineError('Still connecting, try again in a second.'); return; }
  rememberName(name);
  createRoom(name, CF.state.difficulty, CF.state.powerupsEnabled, CF.state.questionTopic, CF.state.challengeMode, CF.state.selectedGame || 'cricfour', onlineMatchOvers);
}
$('createRoomBtn').addEventListener('click', submitCreate);
$('onlineName').addEventListener('keydown', e => { if (e.key === 'Enter') submitCreate(); });

function submitFindRoom() {
  const code = normalizeRoomCode($('joinRoomCodeInput').value);
  if (code.length < 6) { showOnlineError('Room codes have 6 characters.'); return; }
  if (!mp.uid) { showOnlineError('Still connecting, try again in a second.'); return; }
  joinRoom(code); // no name yet: opens the name screen
}
$('joinRoomBtn').addEventListener('click', submitFindRoom);
$('joinRoomCodeInput').addEventListener('keydown', e => { if (e.key === 'Enter') submitFindRoom(); });
$('joinRoomCodeInput').addEventListener('input', e => {
  const v = normalizeRoomCode(e.target.value);
  e.target.value = v;
});

async function submitJoinName() {
  const name = $('joinNameInput').value.trim().slice(0, 16);
  const err = $('joinNameError');
  if (!name) { err.textContent = 'Enter your name to join.'; err.hidden = false; $('joinNameInput').focus(); return; }
  err.hidden = true;
  $('joinConfirmBtn').disabled = true;
  await joinRoom(mp.pendingJoinCode, name);
  if (!mp.roomRef) $('joinConfirmBtn').disabled = false;
}
$('joinConfirmBtn').addEventListener('click', submitJoinName);
$('joinNameInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !$('joinConfirmBtn').disabled) submitJoinName(); });
$('joinCancelBtn').addEventListener('click', () => { clearRoomParam(); CF.showScreen('homeScreen'); });

$('onlineBackBtn').addEventListener('click', () => CF.showScreen('homeScreen'));

$('copyInviteBtn').addEventListener('click', async () => {
  const link = $('lobbyInviteLink').value;
  try {
    await navigator.clipboard.writeText(link);
    showToastFromMP('Invite link copied!');
  } catch {
    $('lobbyInviteLink').select();
    showToastFromMP('Invite link selected — press and hold to copy');
  }
});

$('shareInviteBtn').addEventListener('click', async () => {
  const link = $('lobbyInviteLink').value;
  const code = mp.roomCode || $('lobbyRoomCode').textContent;
  const shareData = {
    title: 'Join my Cric Four match',
    text: `🏏 Join my Cric Four room: ${code}`,
    url: link
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      showToastFromMP('Invite shared!');
    } catch (error) {
      if (error?.name !== 'AbortError') showToastFromMP('Sharing unavailable — use Copy link');
    }
  } else {
    try {
      await navigator.clipboard.writeText(link);
      showToastFromMP('Invite link copied!');
    } catch {
      $('lobbyInviteLink').select();
      showToastFromMP('Invite link selected — press and hold to copy');
    }
  }
});

$('whatsappInviteBtn').addEventListener('click', () => {
  const link = $('lobbyInviteLink').value;
  const code = mp.roomCode || $('lobbyRoomCode').textContent;
  const message = encodeURIComponent(`🏏 Join my Cric Four match!\nRoom code: ${code}\n${link}`);
  window.open(`https://wa.me/?text=${message}`, '_blank', 'noopener,noreferrer');
});

$('lobbyLeaveBtn').addEventListener('click', () => {
  if (mp.roomRef) leaveRoom(); else CF.showScreen('homeScreen');
});

// Shared invite link (?room=CODE): show the name screen right away, sign in behind it
{
  const code = roomFromURL();
  if (code) { showJoinPending(code); initOnlineMode(); }
}

/* ═══════════════════════════════════════════════════════════════
   ONLINE QUIZ MATCH CONTROLLER
   Stores compact question references { id, index, type, optionOrder }
   in rooms/{code}/currentQuestion so state stays small.
═══════════════════════════════════════════════════════════════ */

let mpMatchPhaseTimer = null;
let mpMatchRenderedKey = null;

function clearOnlineMatchTimers() {
  if (mpMatchPhaseTimer) { clearInterval(mpMatchPhaseTimer); mpMatchPhaseTimer = null; }
}

function createOnlineInnings(battingSlot, bowlingSlot, maxOvers, maxWickets) {
  return {
    battingSlot,
    bowlingSlot,
    maxOvers,
    maxWickets,
    runs: 0,
    wickets: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    qAsked: 0,
    qCorrect: 0,
    drsLeft: QuizMatch.MATCH_CONFIG.drsLimit,
    googlyLeft: QuizMatch.MATCH_CONFIG.googly.enabled ? QuizMatch.MATCH_CONFIG.googly.limitPerInnings : 0,
    powerplayLeft: QuizMatch.MATCH_CONFIG.powerplayEnabled ? QuizMatch.MATCH_CONFIG.powerplayPerInnings : 0,
    powerplayUsed: false,
    powerplayActiveOver: -1,
    powerplayRuns: 0,
    streak: 0,
    freeHit: false,
    thisOver: {}
  };
}

function createInitialOnlineMatchState(overs, difficulty, forcedFirstBat = null) {
  const tossWinner = forcedFirstBat || (Math.random() < 0.5 ? 'X' : 'O');
  return {
    overs,
    difficulty,
    tossWinner,
    innings1Bat: 'X',
    innings1Bowl: 'O',
    inningsNumber: 1,
    isSuperOver: false,
    target: null,
    phase: forcedFirstBat ? 'bowler-pick' : 'toss-choice',
    battingSlot: forcedFirstBat || 'X',
    bowlingSlot: forcedFirstBat === 'O' ? 'X' : 'O',
    pickedCategory: null,
    pickedShot: null,
    isGoogly: false,
    isDRSRetry: false,
    pendingOut: false,
    pendingWicketCost: 0,
    streak: 0,
    freeHit: false,
    phaseStartTime: Date.now(),
    innings1: forcedFirstBat ? createOnlineInnings(forcedFirstBat, forcedFirstBat === 'X' ? 'O' : 'X', overs, QuizMatch.MATCH_CONFIG.wicketsPerSide) : null,
    innings2: null,
    superOver1: null,
    superOver2: null,
    suddenDeath: { active: false, phase: 'X', xCorrect: null },
    lastBallOutcome: null,
    winner: null,
    resultText: ''
  };
}

function getActiveOnlineInnings(ms) {
  if (!ms) return null;
  if (ms.inningsNumber === 1) return ms.innings1;
  if (ms.inningsNumber === 2) return ms.innings2;
  if (ms.inningsNumber === 3) return ms.superOver1;
  if (ms.inningsNumber === 4) return ms.superOver2;
  return null;
}

function enterOnlineMatch(data) {
  mpMatchRenderedKey = null;
  clearOnlineMatchTimers();
  CF.showScreen('matchScreen');
  const leaveBtn = document.getElementById('leaveOnlineMatchBtn');
  if (leaveBtn) {
    leaveBtn.hidden = false;
    leaveBtn.onclick = () => {
      if (confirm('Leave the match? Your opponent will win by forfeit.')) {
        clearOnlineMatchTimers();
        leaveRoom();
      }
    };
  }
  renderMatchFromDB(data);
}

function buildCompactQuestionRef(category, difficulty, isGoogly, usedDB) {
  const useWhoami = isGoogly && typeof WHOAMI_BANK !== 'undefined';
  const picked = useWhoami
    ? pickChallengeQuestion('whoami', difficulty, 'all', usedDB || {})
    : pickMatchQuestion(category, difficulty, usedDB || {});
  const bank = useWhoami ? WHOAMI_BANK : QUESTION_BANK;
  const idx = typeof picked.index === 'number' ? picked.index : bank.findIndex(q => q.id === picked.id);
  const id = picked.id || picked.raw?.id;

  if (!id || idx < 0) {
    console.error('[QuizMatch] buildCompactQuestionRef failed to resolve question id/index', { category, difficulty, isGoogly, picked });
    throw new Error('Failed to build compact question reference: missing id or index');
  }

  const perm = shuffleArray([0, 1, 2, 3]);
  const ref = {
    type: useWhoami ? 'whoami' : 'classic',
    index: idx,
    id,
    optionOrder: perm,
    category: picked.raw.category,
    difficulty: picked.raw.difficulty
  };
  console.log('[QuizMatch] buildCompactQuestionRef', { category: ref.category, difficulty: ref.difficulty, id: ref.id });
  return { ref, key: picked.key };
}

function resolveOnlineMatchQuestion(qRef) {
  if (!qRef) return null;
  const isWhoami = qRef.type === 'whoami' && typeof WHOAMI_BANK !== 'undefined';
  const bank = isWhoami ? WHOAMI_BANK : QUESTION_BANK;

  let raw = qRef.id ? bank.find(q => q.id === qRef.id) : null;
  if (!raw && typeof qRef.index === 'number' && qRef.index >= 0 && qRef.index < bank.length) {
    console.error('[QuizMatch] resolveOnlineMatchQuestion: id not found, falling back to index', qRef);
    raw = bank[qRef.index];
  }
  if (!raw) {
    console.error('[QuizMatch] resolveOnlineMatchQuestion: id not found in bank, using category/difficulty fallback', qRef);
    raw = bank.find(q => (!qRef.category || q.category === qRef.category) && (!qRef.difficulty || q.difficulty === qRef.difficulty))
      || bank.find(q => !qRef.category || q.category === qRef.category)
      || bank.find(q => !qRef.difficulty || q.difficulty === qRef.difficulty);
  }
  if (!raw) {
    console.error('[QuizMatch] resolveOnlineMatchQuestion: no matching question found', qRef);
    return null;
  }

  if ((qRef.category && raw.category !== qRef.category) || (qRef.difficulty && raw.difficulty !== qRef.difficulty)) {
    console.warn('[QuizMatch] resolveOnlineMatchQuestion: category/difficulty mismatch', {
      ref: qRef,
      resolved: { id: raw.id, category: raw.category, difficulty: raw.difficulty }
    });
  }
  console.log('[QuizMatch] resolveOnlineMatchQuestion', { category: raw.category, difficulty: raw.difficulty, id: raw.id });

  const order = qRef.optionOrder || [0, 1, 2, 3];
  const options = order.map(i => raw.options[i]);
  const answerIdx = order.indexOf(raw.answerIndex);
  return { ...raw, type: isWhoami ? 'whoami' : 'classic', options, answerIdx, shuffledAnswerIndex: answerIdx };
}

function renderMatchFromDB(data) {
  if (data.status === 'waiting') return;
  handlePresenceChange(data);

  if (data.status === 'abandoned') {
    clearOnlineMatchTimers();
    showOnlineError('The other player left the match.', true);
    return;
  }
  if (document.getElementById('onlineLobbyScreen')?.classList.contains('active')) return;

  const ms = data.matchState;
  if (!ms) return;

  const teams = { X: data.hostName || 'Host', O: data.guestName || 'Guest' };

  // Handle forfeit win when opponent disconnects for 30s
  if (data.status === 'finished' && ms.phase !== 'finished') {
    ms.phase = 'finished';
    ms.winner = data.winner || mp.playerSlot;
    ms.resultText = `${teams[ms.winner]} won by forfeit!`;
  }

  const inn = getActiveOnlineInnings(ms);
  const renderKey = `${ms.phase}|${ms.inningsNumber}|${inn?.balls || 0}|${ms.pickedCategory || ''}|${ms.pickedShot || ''}|${inn?.powerplayUsed || false}|${ms.pendingOut || false}|${ms.suddenDeath?.phase || ''}|${data.rematch?.hostWants || false}|${data.rematch?.guestWants || false}`;

  // Update scoreboard header whenever inn exists
  if (inn) {
    const batName  = teams[inn.battingSlot];
    const bowlName = teams[inn.bowlingSlot];
    const currentOverIdx = Math.floor(inn.balls / QuizMatch.MATCH_CONFIG.ballsPerOver);
    const isPP = QuizMatch.MATCH_CONFIG.powerplayEnabled && !ms.isSuperOver && inn.powerplayActiveOver === currentOverIdx;
    const isFH = Boolean(QuizMatch.MATCH_CONFIG.streakFreeHitEnabled && inn.freeHit);

    document.getElementById('mBatName').textContent  = batName;
    document.getElementById('mBowlName').textContent = bowlName;
    document.getElementById('mScore').textContent    = `${inn.runs}/${inn.wickets}`;
    document.getElementById('mOvers').textContent    = `${QuizMatch.formatOvers(inn.balls)} / ${inn.maxOvers}.0 ov`;
    document.getElementById('mCrr').textContent      = `CRR ${QuizMatch.computeRunRate(inn.runs, inn.balls)}`;

    const ppBadge = document.getElementById('mPowerplayBadge');
    const fhBadge = document.getElementById('mFreeHitBadge');
    if (ppBadge) ppBadge.hidden = !isPP;
    if (fhBadge) fhBadge.hidden = !isFH;

    const streakRow = document.getElementById('mStreakRow');
    if (streakRow) {
      streakRow.hidden = !QuizMatch.MATCH_CONFIG.streakFreeHitEnabled;
      const bats = streakRow.querySelector('#mStreakBats');
      if (bats) {
        bats.innerHTML = Array.from({ length: QuizMatch.MATCH_CONFIG.streakLength }, (_, idx) => {
          const lit = isFH || idx < (inn.streak || 0);
          return `<span class="streak-bat ${lit ? 'is-lit' : ''}" aria-hidden="true">🏏</span>`;
        }).join('');
      }
    }

    const chaseEl = document.getElementById('mChaseInfo');
    if ((ms.inningsNumber === 2 || ms.inningsNumber === 4) && ms.target != null) {
      const maxBalls = inn.maxOvers * QuizMatch.MATCH_CONFIG.ballsPerOver;
      const ballsLeft = Math.max(0, maxBalls - inn.balls);
      const runsNeeded = Math.max(0, ms.target - inn.runs);
      const rrr = ballsLeft > 0 ? ((runsNeeded / ballsLeft) * 6).toFixed(2) : '0.00';
      chaseEl.textContent = `Target ${ms.target} · Need ${runsNeeded} off ${ballsLeft} balls · RRR ${rrr}`;
      chaseEl.hidden = false;
    } else {
      chaseEl.hidden = true;
    }

    const tags = [ms.isSuperOver ? 'SUPER OVER' : '', isPP ? 'POWERPLAY (2x)' : '', isFH ? 'FREE HIT' : ''].filter(Boolean).join(' · ');
    document.getElementById('mRoleBanner').textContent = `${tags ? tags + ' · ' : ''}Bowling: ${bowlName} · Batting: ${batName}`;

    const overEl = document.getElementById('mThisOver');
    overEl.innerHTML = '';
    const thisOverArr = Array.isArray(inn.thisOver) ? inn.thisOver : Object.values(inn.thisOver || {});
    for (let i = 0; i < QuizMatch.MATCH_CONFIG.ballsPerOver; i++) {
      const item = thisOverArr[i];
      const sym = item?.sym;
      const dot = document.createElement('span');
      dot.className = 'over-ball' + (sym ? ` ball-${sym}` : '') + (item?.pp ? ' is-pp' : '') + (item?.fh ? ' is-fh' : '');
      dot.textContent = sym === 'dot' ? '•' : (sym || '');
      overEl.appendChild(dot);
    }
  }

  // Screen routing
  if (ms.phase === 'innings-break' || ms.phase === 'superover-break') {
    clearOnlineMatchTimers();
    clearOnlineModal();
    renderOnlineMatchBreak(data, ms, teams);
    return;
  }

  if (ms.phase === 'finished') {
    clearOnlineMatchTimers();
    clearOnlineModal();
    renderOnlineMatchSummary(data, ms, teams);
    return;
  }

  if (!document.getElementById('matchScreen').classList.contains('active')) {
    CF.showScreen('matchScreen');
  }

  if (renderKey === mpMatchRenderedKey && ms.phase !== 'question') return;
  mpMatchRenderedKey = renderKey;
  clearOnlineMatchTimers();

  const stepBox = document.getElementById('mStepBox');
  stepBox.innerHTML = '';

  if (ms.phase === 'toss-choice') {
    renderOnlineTossChoice(ms, teams, stepBox);
  } else if (ms.phase === 'bowler-pick') {
    renderOnlineBowlerPick(data, ms, inn, teams, stepBox);
  } else if (ms.phase === 'batter-pick') {
    renderOnlineBatterPick(data, ms, inn, teams, stepBox);
  } else if (ms.phase === 'question') {
    renderOnlineMatchQuestion(data, ms, inn, teams, stepBox);
  } else if (ms.phase === 'result') {
    renderOnlineMatchResult(data, ms, inn, teams, stepBox);
  } else if (ms.phase === 'sudden-death') {
    renderOnlineMatchSuddenDeath(data, ms, teams, stepBox);
  }
}

function renderOnlineTossChoice(ms, teams, container) {
  const twName = teams[ms.tossWinner];
  if (ms.tossWinner === mp.playerSlot) {
    container.innerHTML = `
      <p class="m-prompt">${twName} won the toss! Choose first:</p>
      <div class="toss-choices">
        <button type="button" class="btn-primary" id="mpTossBatBtn">Bat First</button>
        <button type="button" class="btn-secondary" id="mpTossBowlBtn">Bowl First</button>
      </div>`;
    const choose = async (dec) => {
      const bat = dec === 'bat' ? ms.tossWinner : (ms.tossWinner === 'X' ? 'O' : 'X');
      const bowl = bat === 'X' ? 'O' : 'X';
      await update(mp.roomRef, {
        'matchState/innings1Bat': bat,
        'matchState/innings1Bowl': bowl,
        'matchState/battingSlot': bat,
        'matchState/bowlingSlot': bowl,
        'matchState/innings1': createOnlineInnings(bat, bowl, ms.overs, QuizMatch.MATCH_CONFIG.wicketsPerSide),
        'matchState/phase': 'bowler-pick',
        'matchState/phaseStartTime': serverNow()
      });
    };
    container.querySelector('#mpTossBatBtn').onclick = () => choose('bat');
    container.querySelector('#mpTossBowlBtn').onclick = () => choose('bowl');
  } else {
    container.innerHTML = `<p class="m-prompt">${twName} won the toss! Waiting for their choice…</p>`;
  }
}

function renderOnlineBowlerPick(data, ms, inn, teams, container) {
  const isBowler = ms.bowlingSlot === mp.playerSlot;
  const elapsed = Math.floor((serverNow() - (ms.phaseStartTime || serverNow())) / 1000);
  let secs = Math.max(0, 10 - elapsed);

  const cats = typeof getQuestionCategories === 'function' ? getQuestionCategories() : ['IPL', 'World Cups', 'Test records', 'Rules and terminology', 'Legendary players', 'Stadiums and trivia'];

  async function submitCat(cat, googly) {
    clearOnlineMatchTimers();
    const useGoogly = Boolean(googly && (inn.googlyLeft || 0) > 0);
    const innKey = ms.inningsNumber === 1 ? 'innings1' : ms.inningsNumber === 2 ? 'innings2' : ms.inningsNumber === 3 ? 'superOver1' : 'superOver2';
    const updates = {
      'matchState/pickedCategory': cat,
      'matchState/isGoogly': useGoogly,
      'matchState/phase': 'batter-pick',
      'matchState/phaseStartTime': serverNow()
    };
    if (useGoogly) updates[`matchState/${innKey}/googlyLeft`] = Math.max(0, (inn.googlyLeft || 1) - 1);
    await update(mp.roomRef, updates);
  }

  if (isBowler) {
    let googlyOn = false;
    container.innerHTML = `
      <p class="m-prompt">Your turn to bowl! Pick a category (<span id="mpPickTimer">${secs}</span>s)</p>
      <div class="m-cat-grid" id="mpCatGrid"></div>
      ${(inn.googlyLeft || 0) > 0 && window.ChallengeRegistry?.whoami ? `<button type="button" class="btn-secondary m-googly-btn" id="mpGooglyToggle">Bowl a Googly (${inn.googlyLeft} left)</button>` : ''}
    `;
    const gBtn = container.querySelector('#mpGooglyToggle');
    gBtn?.addEventListener('click', () => { googlyOn = !googlyOn; gBtn.classList.toggle('is-active', googlyOn); });
    const grid = container.querySelector('#mpCatGrid');
    cats.forEach(cat => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'm-choice-btn';
      b.textContent = cat;
      b.onclick = () => submitCat(cat, googlyOn);
      grid.appendChild(b);
    });
    mpMatchPhaseTimer = setInterval(() => {
      secs--;
      const t = document.getElementById('mpPickTimer');
      if (t) t.textContent = Math.max(0, secs);
      if (secs <= 0) {
        clearOnlineMatchTimers();
        submitCat(cats[Math.floor(Math.random() * cats.length)], false);
      }
    }, 1000);
  } else {
    container.innerHTML = `<p class="m-prompt">Waiting for ${teams[ms.bowlingSlot]} to pick a category… (<span id="mpPickTimer">${secs}</span>s)</p>`;
    mpMatchPhaseTimer = setInterval(() => {
      secs--;
      const t = document.getElementById('mpPickTimer');
      if (t) t.textContent = Math.max(0, secs);
      if (secs <= 0) clearOnlineMatchTimers();
    }, 1000);
  }
}

function renderOnlineBatterPick(data, ms, inn, teams, container) {
  const isBatter = ms.battingSlot === mp.playerSlot;
  const elapsed = Math.floor((serverNow() - (ms.phaseStartTime || serverNow())) / 1000);
  let secs = Math.max(0, 10 - elapsed);
  const innKey = ms.inningsNumber === 1 ? 'innings1' : ms.inningsNumber === 2 ? 'innings2' : ms.inningsNumber === 3 ? 'superOver1' : 'superOver2';
  const currentOverIdx = Math.floor((inn.balls || 0) / QuizMatch.MATCH_CONFIG.ballsPerOver);
  const canPP = QuizMatch.MATCH_CONFIG.powerplayEnabled && !ms.isSuperOver && (inn.powerplayLeft || 0) > 0 && !inn.powerplayUsed && (inn.balls % QuizMatch.MATCH_CONFIG.ballsPerOver === 0);
  const isPP = QuizMatch.MATCH_CONFIG.powerplayEnabled && !ms.isSuperOver && inn.powerplayActiveOver === currentOverIdx;
  const isFH = Boolean(QuizMatch.MATCH_CONFIG.streakFreeHitEnabled && inn.freeHit);

  async function submitShot(shotKey) {
    clearOnlineMatchTimers();
    const diff = ms.isGoogly ? ms.difficulty : (QuizMatch.MATCH_CONFIG.shots[shotKey]?.difficulty || ms.difficulty);
    const built = buildCompactQuestionRef(ms.pickedCategory, diff, ms.isGoogly, data.usedQuestionIndices);
    await update(mp.roomRef, {
      'matchState/pickedShot': shotKey,
      'matchState/isDRSRetry': false,
      'matchState/pendingOut': false,
      'matchState/phase': 'question',
      currentQuestion: JSON.stringify(built.ref),
      questionStartTime: serverNow(),
      [`usedQuestionIndices/${built.key}`]: true
    });
  }

  if (isBatter) {
    container.innerHTML = `
      <p class="m-prompt">Choose your shot! (<span id="mpShotTimer">${secs}</span>s)</p>
      <p class="m-sub">${teams[ms.bowlingSlot]} bowled: <strong>${ms.pickedCategory}</strong>${ms.isGoogly ? ' · <strong>GOOGLY!</strong>' : ''}</p>
      ${isFH ? `<p class="m-fh-notice">FREE HIT ACTIVE — Safe on miss!</p>` : ''}
      ${QuizMatch.MATCH_CONFIG.powerplayEnabled && !ms.isSuperOver && (canPP || inn.powerplayUsed) ? `
        <button type="button" class="btn-secondary m-pp-btn ${inn.powerplayUsed ? 'is-used' : ''}" id="mpCallPPBtn" ${!canPP ? 'disabled' : ''}>
          ${inn.powerplayUsed ? 'Powerplay: Used' : 'Call Powerplay (2x runs · 2x wicket risk)'}
        </button>` : ''}
      <div class="m-shot-grid" id="mpShotGrid"></div>
    `;

    container.querySelector('#mpCallPPBtn')?.addEventListener('click', async () => {
      await update(mp.roomRef, {
        [`matchState/${innKey}/powerplayLeft`]: 0,
        [`matchState/${innKey}/powerplayUsed`]: true,
        [`matchState/${innKey}/powerplayActiveOver`]: currentOverIdx
      });
    });

    const mult = isPP ? QuizMatch.MATCH_CONFIG.powerplayMultiplier : 1;
    const grid = container.querySelector('#mpShotGrid');
    ['defend', 'drive', 'slog'].forEach(key => {
      const cfg = QuizMatch.MATCH_CONFIG.shots[key];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `m-shot-btn shot-${key}`;
      b.innerHTML = `<span class="shot-title">${cfg.label}</span><span class="shot-meta">+${cfg.runs * mult} · ${isFH ? 'Safe (Free Hit)' : (isPP && cfg.outOnWrong ? '2 Wkts on miss' : cfg.risk)}</span>`;
      b.onclick = () => submitShot(key);
      grid.appendChild(b);
    });

    mpMatchPhaseTimer = setInterval(() => {
      secs--;
      const t = document.getElementById('mpShotTimer');
      if (t) t.textContent = Math.max(0, secs);
      if (secs <= 0) {
        clearOnlineMatchTimers();
        submitShot('defend'); // No Powerplay on timeout
      }
    }, 1000);
  } else {
    container.innerHTML = `<p class="m-prompt">${teams[ms.bowlingSlot]} bowled <strong>${ms.pickedCategory}</strong>. Waiting for ${teams[ms.battingSlot]} to pick a shot… (<span id="mpShotTimer">${secs}</span>s)</p>`;
    mpMatchPhaseTimer = setInterval(() => {
      secs--;
      const t = document.getElementById('mpShotTimer');
      if (t) t.textContent = Math.max(0, secs);
      if (secs <= 0) clearOnlineMatchTimers();
    }, 1000);
  }
}

function renderOnlineMatchQuestion(data, ms, inn, teams, container) {
  const qRef = JSON.parse(data.currentQuestion || '{}');
  const duration = qRef.type === 'whoami' ? 20 : QuizMatch.MATCH_CONFIG.questionSeconds;
  const elapsed = Math.floor((serverNow() - (data.questionStartTime || serverNow())) / 1000);
  let secs = Math.max(0, duration - elapsed);

  if (ms.battingSlot === mp.playerSlot) {
    const resolved = resolveOnlineMatchQuestion(qRef);
    const shotCfg = QuizMatch.MATCH_CONFIG.shots[ms.pickedShot] || QuizMatch.MATCH_CONFIG.shots.defend;
    container.innerHTML = `<p class="m-prompt">Ball in play — answer to score!</p>`;

    async function handleOutcome(res) {
      document.getElementById('questionModal').hidden = true;
      await applyOnlineMatchAnswer(data, !!res?.success, res?.detail?.clueNumber || 5);
    }

    if (secs <= 0) {
      handleOutcome({ success: false });
      return;
    }

    CF.openModalFromData(resolved, secs, {
      contextLabel: `${teams[ms.bowlingSlot]} bowled ${ms.pickedCategory} · ${shotCfg.label}`,
      onResult: handleOutcome,
      onTimeout: () => handleOutcome({ success: false })
    });
  } else {
    container.innerHTML = `
      <div class="oab-inner">
        <p class="oab-text"><strong>${teams[ms.battingSlot]}</strong> is answering (${ms.pickedCategory} · ${ms.pickedShot})…</p>
        <div class="oab-timer" id="mpSpecTimer">${secs}s</div>
      </div>`;
    mpMatchPhaseTimer = setInterval(() => {
      secs = Math.max(0, secs - 1);
      const t = document.getElementById('mpSpecTimer');
      if (t) t.textContent = `${secs}s`;
      if (secs <= 0) clearOnlineMatchTimers();
    }, 1000);
  }
}

async function applyOnlineMatchAnswer(data, success, clueNumber = 5) {
  const ms = JSON.parse(JSON.stringify(data.matchState));
  const innKey = ms.inningsNumber === 1 ? 'innings1' : ms.inningsNumber === 2 ? 'innings2' : ms.inningsNumber === 3 ? 'superOver1' : 'superOver2';
  const inn = ms[innKey];
  const shotCfg = QuizMatch.MATCH_CONFIG.shots[ms.pickedShot] || QuizMatch.MATCH_CONFIG.shots.defend;
  const currentOverIdx = Math.floor(inn.balls / QuizMatch.MATCH_CONFIG.ballsPerOver);
  const wasPP = QuizMatch.MATCH_CONFIG.powerplayEnabled && !ms.isSuperOver && inn.powerplayActiveOver === currentOverIdx;
  const wasFH = Boolean(QuizMatch.MATCH_CONFIG.streakFreeHitEnabled && inn.freeHit);

  if (success) {
    let baseRuns = shotCfg.runs;
    if (ms.isGoogly) baseRuns = Math.max(baseRuns, QuizMatch.MATCH_CONFIG.googly.clueBonusRuns[clueNumber] ?? 1);
    const runs = wasPP ? baseRuns * QuizMatch.MATCH_CONFIG.powerplayMultiplier : baseRuns;
    inn.balls += 1;
    inn.runs += runs;
    if (wasPP) inn.powerplayRuns = (inn.powerplayRuns || 0) + runs;
    if (runs >= 4 && runs < 6) inn.fours += 1;
    if (runs >= 6) { if (runs === 8) inn.fours += 1; else inn.sixes += 1; }
    inn.qAsked += 1; inn.qCorrect += 1;

    if (wasFH) { inn.freeHit = false; inn.streak = 0; }
    else if (QuizMatch.MATCH_CONFIG.streakFreeHitEnabled) {
      inn.streak = (inn.streak || 0) + 1;
      if (inn.streak >= QuizMatch.MATCH_CONFIG.streakLength) inn.freeHit = true;
    }

    const sym = baseRuns >= 6 ? '6' : baseRuns >= 4 ? '4' : '1';
    const arr = Array.isArray(inn.thisOver) ? inn.thisOver : Object.values(inn.thisOver || {});
    const nextOver = arr.length >= 6 ? [{ sym, pp: wasPP, fh: wasFH }] : [...arr, { sym, pp: wasPP, fh: wasFH }];
    inn.thisOver = nextOver;
    ms.pendingOut = false;
    ms.lastBallOutcome = { outcomeKey: sym, runsScored: runs, isOut: false, symbol: sym };
    finalizeOnlineBall(ms, inn);
  } else {
    inn.streak = 0;
    if (wasFH) {
      inn.freeHit = false;
      inn.balls += 1; inn.qAsked += 1;
      const arr = Array.isArray(inn.thisOver) ? inn.thisOver : Object.values(inn.thisOver || {});
      inn.thisOver = arr.length >= 6 ? [{ sym: 'dot', pp: wasPP, fh: true }] : [...arr, { sym: 'dot', pp: wasPP, fh: true }];
      ms.pendingOut = false;
      ms.lastBallOutcome = { outcomeKey: 'freeHitUsed', runsScored: 0, isOut: false, symbol: 'dot' };
      finalizeOnlineBall(ms, inn);
    } else if (shotCfg.outOnWrong) {
      const rem = Math.max(0, inn.maxWickets - inn.wickets);
      const cost = wasPP ? Math.min(QuizMatch.MATCH_CONFIG.powerplayWicketCost, rem) : Math.min(1, rem);
      if (!ms.isDRSRetry && (inn.drsLeft || 0) > 0) {
        ms.pendingOut = true;
        ms.pendingWicketCost = cost;
        ms.phase = 'result';
        ms.lastBallOutcome = { outcomeKey: 'pending-out', runsScored: 0, wicketsLost: cost, isOut: true, canReview: true };
      } else {
        inn.balls += 1; inn.wickets += cost; inn.qAsked += 1;
        const arr = Array.isArray(inn.thisOver) ? inn.thisOver : Object.values(inn.thisOver || {});
        inn.thisOver = arr.length >= 6 ? [{ sym: 'W', pp: wasPP, fh: false }] : [...arr, { sym: 'W', pp: wasPP, fh: false }];
        ms.pendingOut = false;
        ms.lastBallOutcome = { outcomeKey: 'wicket', runsScored: 0, wicketsLost: cost, isOut: true, symbol: 'W' };
        finalizeOnlineBall(ms, inn);
      }
    } else {
      inn.balls += 1; inn.qAsked += 1;
      const arr = Array.isArray(inn.thisOver) ? inn.thisOver : Object.values(inn.thisOver || {});
      inn.thisOver = arr.length >= 6 ? [{ sym: 'dot', pp: wasPP, fh: false }] : [...arr, { sym: 'dot', pp: wasPP, fh: false }];
      ms.pendingOut = false;
      ms.lastBallOutcome = { outcomeKey: 'dot', runsScored: 0, isOut: false, symbol: 'dot' };
      finalizeOnlineBall(ms, inn);
    }
  }

  const updates = { matchState: ms, currentQuestion: null, questionStartTime: null };
  if (ms.phase === 'finished') {
    updates.status = 'finished';
    updates.winner = ms.winner;
  }
  await update(mp.roomRef, updates);
}

function finalizeOnlineBall(ms, inn) {
  const maxBalls = inn.maxOvers * QuizMatch.MATCH_CONFIG.ballsPerOver;
  const chased = (ms.inningsNumber === 2 || ms.inningsNumber === 4) && ms.target != null && inn.runs >= ms.target;
  const over = inn.wickets >= inn.maxWickets || inn.balls >= maxBalls || chased;
  if (!over) {
    ms.phase = 'result';
    return;
  }
  if (ms.inningsNumber === 1) {
    ms.target = ms.innings1.runs + 1;
    ms.phase = 'innings-break';
  } else if (ms.inningsNumber === 2) {
    const r1 = ms.innings1.runs, r2 = ms.innings2.runs;
    if (r2 > r1) { ms.winner = ms.innings2.battingSlot; ms.phase = 'finished'; }
    else if (r1 > r2) { ms.winner = ms.innings1.battingSlot; ms.phase = 'finished'; }
    else { ms.isSuperOver = true; ms.phase = 'superover-break'; }
  } else if (ms.inningsNumber === 3) {
    ms.target = ms.superOver1.runs + 1;
    ms.phase = 'innings-break';
  } else if (ms.inningsNumber === 4) {
    const r1 = ms.superOver1.runs, r2 = ms.superOver2.runs;
    if (r2 > r1) { ms.winner = ms.superOver2.battingSlot; ms.phase = 'finished'; }
    else if (r1 > r2) { ms.winner = ms.superOver1.battingSlot; ms.phase = 'finished'; }
    else { ms.suddenDeath = { active: true, phase: ms.superOver1.battingSlot, xCorrect: null }; ms.phase = 'sudden-death'; }
  }
}

function renderOnlineMatchResult(data, ms, inn, teams, container) {
  const out = ms.lastBallOutcome || {};
  const isBatter = ms.battingSlot === mp.playerSlot;
  const innKey = ms.inningsNumber === 1 ? 'innings1' : ms.inningsNumber === 2 ? 'innings2' : ms.inningsNumber === 3 ? 'superOver1' : 'superOver2';

  if (ms.pendingOut && out.canReview) {
    if (isBatter) {
      container.innerHTML = `
        <div class="m-result-box is-out">
          <p class="m-prompt">OUT! Use your DRS Review?</p>
          <div class="m-drs-actions">
            <button type="button" class="btn-primary" id="mpUseDrsBtn">Use DRS Review</button>
            <button type="button" class="btn-secondary" id="mpWalkBtn">Walk (Accept Out)</button>
          </div>
        </div>`;
      container.querySelector('#mpUseDrsBtn').onclick = async () => {
        const diff = ms.isGoogly ? ms.difficulty : (QuizMatch.MATCH_CONFIG.shots[ms.pickedShot]?.difficulty || ms.difficulty);
        const built = buildCompactQuestionRef(ms.pickedCategory, diff, ms.isGoogly, data.usedQuestionIndices);
        await update(mp.roomRef, {
          [`matchState/${innKey}/drsLeft`]: Math.max(0, (inn.drsLeft || 1) - 1),
          'matchState/isDRSRetry': true,
          'matchState/pendingOut': false,
          'matchState/phase': 'question',
          currentQuestion: JSON.stringify(built.ref),
          questionStartTime: serverNow(),
          [`usedQuestionIndices/${built.key}`]: true
        });
      };
      container.querySelector('#mpWalkBtn').onclick = async () => {
        const nextMs = JSON.parse(JSON.stringify(ms));
        const nextInn = nextMs[innKey];
        const cost = nextMs.pendingWicketCost || 1;
        nextInn.balls += 1; nextInn.wickets += cost; nextInn.qAsked += 1;
        const arr = Array.isArray(nextInn.thisOver) ? nextInn.thisOver : Object.values(nextInn.thisOver || {});
        nextInn.thisOver = arr.length >= 6 ? [{ sym: 'W', pp: false, fh: false }] : [...arr, { sym: 'W', pp: false, fh: false }];
        nextMs.pendingOut = false;
        nextMs.lastBallOutcome = { outcomeKey: 'wicket', runsScored: 0, wicketsLost: cost, isOut: true, symbol: 'W' };
        finalizeOnlineBall(nextMs, nextInn);
        const up = { matchState: nextMs };
        if (nextMs.phase === 'finished') { up.status = 'finished'; up.winner = nextMs.winner; }
        await update(mp.roomRef, up);
      };
    } else {
      container.innerHTML = `<p class="m-prompt">${teams[ms.battingSlot]} is considering a DRS Review…</p>`;
    }
    return;
  }

  document.getElementById('mCommentary').textContent = `${out.isOut ? 'Wicket!' : out.runsScored > 0 ? `+${out.runsScored} runs!` : 'Dot ball!'} (${inn.runs}/${inn.wickets} after ${QuizMatch.formatOvers(inn.balls)} ov)`;
  const label = out.isOut ? 'WICKET!' : out.runsScored > 0 ? `+${out.runsScored} RUNS!` : 'DOT BALL';

  if (isBatter) {
    container.innerHTML = `<div class="m-result-box"><p class="m-result-big">${label}</p><button type="button" class="btn-primary" id="mpNextBallBtn">Next Ball</button></div>`;
    container.querySelector('#mpNextBallBtn').onclick = async () => {
      await update(mp.roomRef, {
        'matchState/phase': 'bowler-pick',
        'matchState/pickedCategory': null,
        'matchState/pickedShot': null,
        'matchState/isGoogly': false,
        'matchState/isDRSRetry': false,
        'matchState/phaseStartTime': serverNow()
      });
    };
  } else {
    container.innerHTML = `<div class="m-result-box"><p class="m-result-big">${label}</p><p class="m-sub">Waiting for next ball…</p></div>`;
  }
}

function renderOnlineMatchBreak(data, ms, teams) {
  CF.showScreen('matchBreakScreen');
  const isSO = ms.phase === 'superover-break';
  const inn = getActiveOnlineInnings(ms);
  document.getElementById('mBreakTitle').textContent = isSO ? 'Match Tied — Super Over!' : 'Innings Break';
  document.getElementById('mBreakSummary').textContent = isSO
    ? `Both sides finished on ${ms.innings1.runs}. 1 over, 1 wicket each!`
    : `${teams[inn.battingSlot]} scored ${inn.runs}/${inn.wickets} in ${QuizMatch.formatOvers(inn.balls)} overs.`;
  document.getElementById('mBreakTarget').textContent = isSO
    ? `${teams[ms.innings1Bat]} bats first!`
    : `${teams[inn.bowlingSlot]} needs ${ms.target} runs to win.`;

  const btn = document.getElementById('matchBreakContinueBtn');
  btn.onclick = async () => {
    const next = JSON.parse(JSON.stringify(ms));
    if (ms.inningsNumber === 1) {
      next.inningsNumber = 2;
      next.battingSlot = ms.innings1Bowl;
      next.bowlingSlot = ms.innings1Bat;
      next.innings2 = createOnlineInnings(next.battingSlot, next.bowlingSlot, ms.overs, QuizMatch.MATCH_CONFIG.wicketsPerSide);
    } else if (ms.phase === 'superover-break') {
      next.inningsNumber = 3;
      next.isSuperOver = true;
      next.target = null;
      next.battingSlot = ms.innings1Bat;
      next.bowlingSlot = ms.innings1Bowl;
      next.superOver1 = createOnlineInnings(next.battingSlot, next.bowlingSlot, 1, 1);
    } else if (ms.inningsNumber === 3) {
      next.inningsNumber = 4;
      next.battingSlot = ms.innings1Bowl;
      next.bowlingSlot = ms.innings1Bat;
      next.superOver2 = createOnlineInnings(next.battingSlot, next.bowlingSlot, 1, 1);
    }
    next.phase = 'bowler-pick';
    next.pickedCategory = null;
    next.pickedShot = null;
    next.phaseStartTime = serverNow();
    await update(mp.roomRef, { matchState: next });
  };
}

function renderOnlineMatchSuddenDeath(data, ms, teams, container) {
  const sd = ms.suddenDeath;
  const activeSlot = sd.phase;
  if (!data.currentQuestion && activeSlot === mp.playerSlot) {
    const built = buildCompactQuestionRef(null, ms.difficulty, false, data.usedQuestionIndices);
    update(mp.roomRef, { currentQuestion: JSON.stringify(built.ref), questionStartTime: serverNow(), [`usedQuestionIndices/${built.key}`]: true });
    return;
  }
  if (!data.currentQuestion) {
    container.innerHTML = `<p class="m-prompt">Sudden Death — ${teams[activeSlot]}'s turn…</p>`;
    return;
  }
  const qRef = JSON.parse(data.currentQuestion);
  const elapsed = Math.floor((serverNow() - (data.questionStartTime || serverNow())) / 1000);
  const secs = Math.max(0, 15 - elapsed);

  if (activeSlot === mp.playerSlot) {
    const resolved = resolveOnlineMatchQuestion(qRef);
    const submitSD = async (ok) => {
      document.getElementById('questionModal').hidden = true;
      const next = JSON.parse(JSON.stringify(ms));
      const first = ms.superOver1?.battingSlot || 'X';
      const second = ms.superOver2?.battingSlot || 'O';
      if (sd.phase === first) {
        next.suddenDeath.xCorrect = ok;
        next.suddenDeath.phase = second;
        await update(mp.roomRef, { matchState: next, currentQuestion: null, questionStartTime: null });
      } else {
        if (sd.xCorrect && !ok) { next.winner = first; next.phase = 'finished'; }
        else if (!sd.xCorrect && ok) { next.winner = second; next.phase = 'finished'; }
        else { next.suddenDeath.phase = first; next.suddenDeath.xCorrect = null; }
        const up = { matchState: next, currentQuestion: null, questionStartTime: null };
        if (next.phase === 'finished') { up.status = 'finished'; up.winner = next.winner; }
        await update(mp.roomRef, up);
      }
    };
    CF.openModalFromData(resolved, secs, {
      contextLabel: `Sudden Death — ${teams[activeSlot]}`,
      onResult: (r) => submitSD(!!r?.success),
      onTimeout: () => submitSD(false)
    });
  } else {
    container.innerHTML = `<p class="m-prompt">Sudden Death — ${teams[activeSlot]} is answering… (${secs}s)</p>`;
  }
}

function renderOnlineMatchSummary(data, ms, teams) {
  CF.showScreen('matchSummaryScreen');
  const w = ms.winner || data.winner;
  const r1 = ms.innings1?.runs || 0;
  const r2 = ms.innings2?.runs || 0;
  let resultText = ms.resultText || '';
  if (!resultText && w) {
    if (w === ms.innings2?.battingSlot && r2 > r1) {
      const rem = Math.max(0, (ms.innings2.maxWickets || 3) - (ms.innings2.wickets || 0));
      resultText = `${teams[w]} won by ${rem} wicket${rem === 1 ? '' : 's'}`;
    } else if (w === ms.innings1?.battingSlot && r1 > r2) {
      resultText = `${teams[w]} won by ${r1 - r2} run${r1 - r2 === 1 ? '' : 's'}`;
    } else {
      resultText = `${teams[w]} won!`;
    }
  }
  document.getElementById('mSummaryResult').textContent = resultText || 'Match Complete';

  const fmtAcc = i => i && i.qAsked ? `${Math.round((i.qCorrect / i.qAsked) * 100)}%` : '—';
  document.getElementById('mSummaryCards').innerHTML = [ms.innings1, ms.innings2].filter(Boolean).map(inn => `
    <div class="m-sum-card">
      <h4>${teams[inn.battingSlot]}</h4>
      <p class="m-sum-score">${inn.runs}/${inn.wickets} <span>(${QuizMatch.formatOvers(inn.balls)} ov)</span></p>
      <p class="m-sum-meta">4s: ${inn.fours} · 6s: ${inn.sixes} · Acc: ${fmtAcc(inn)}</p>
      <p class="m-sum-meta">${inn.powerplayUsed ? `Powerplay: ${inn.powerplayRuns || 0} runs` : 'Powerplay: Unused'}</p>
    </div>
  `).join('');

  const btn = document.getElementById('matchRematchBtn');
  const mine   = mp.role === 'host' ? data.rematch?.hostWants  : data.rematch?.guestWants;
  const theirs = mp.role === 'host' ? data.rematch?.guestWants : data.rematch?.hostWants;
  btn.disabled = !!mine;
  btn.textContent = mine ? 'Waiting for opponent…' : theirs ? 'Accept Rematch' : 'Rematch';
  btn.onclick = requestRematch;

  document.getElementById('matchHomeBtn').onclick = () => leaveRoom();

  if (data.rematch?.hostWants && data.rematch?.guestWants && mp.role === 'host') {
    const nextFirst = ms.innings1Bat === 'X' ? 'O' : 'X';
    const nextMs = createInitialOnlineMatchState(ms.overs, ms.difficulty, nextFirst);
    update(mp.roomRef, {
      status: 'playing',
      winner: null,
      currentQuestion: null,
      questionStartTime: null,
      matchState: nextMs,
      'rematch/hostWants': false,
      'rematch/guestWants': false,
      'rematch/round': (data.rematch?.round || 1) + 1,
      usedQuestionIndices: {}
    });
  }
}
