/**
 * challenges.js — Cric Four Challenge Type Registry
 *
 * Registers all 5 challenge types:
 *  - classic     : 4-option MCQ (15s) -> Single
 *  - whoami      : Googly, 5 progressive clues every 4s (20s) -> Six / Four / Single
 *  - higherlower : Head to Head A vs B (8s, or 3-chain on Hard -> Four) -> Single / Four
 *  - truefalse   : Rapid Over, 3 True/False statements (6s each, need 2/3) -> Single / Four
 *  - order       : Batting Order, tap-to-order 4 items (20s) -> Four
 *
 * KNOWN LIMITATION (client-side answer checking):
 * The question banks live in questions.js on the client. Answer checking is
 * isolated in one `check*Answer()` function per type below so it can be moved
 * to a server/Cloud Function later without changing the UI or game flow.
 */

'use strict';

(function () {
  const TIER_STREAK = { single: 1, four: 2, six: 3 };
  const TIER_LABEL  = { single: 'Single', four: 'FOUR!', six: 'SIX!' };

  const CHALLENGE_META = {
    classic: {
      label: 'Classic',
      banner: 'CLASSIC! Answer to drop',
      duration: 15,
      iconSvg: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.7"/><circle cx="12" cy="17.5" r=".7" fill="currentColor"/></svg>'
    },
    whoami: {
      label: 'Googly',
      banner: 'GOOGLY! Who am I?',
      duration: 20,
      iconSvg: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3c3 4 5 7 5 11a5 5 0 0 1-10 0c0-4 2-7 5-11z"/><circle cx="12" cy="14" r="1.5"/></svg>'
    },
    higherlower: {
      label: 'Head to Head',
      banner: 'HEAD TO HEAD! Higher value?',
      duration: 8,
      iconSvg: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 20V4m0 0L4 7m3-3l3 3"/><path d="M17 4v16m0 0l-3-3m3 3l3-3"/></svg>'
    },
    truefalse: {
      label: 'Rapid Over',
      banner: 'RAPID OVER! 2 of 3 to score',
      duration: 6,
      iconSvg: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>'
    },
    order: {
      label: 'Batting Order',
      banner: 'BATTING ORDER! Tap 1 to 4',
      duration: 20,
      iconSvg: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/></svg>'
    }
  };

  /* ── Shared active timer handle ─────────────────────────── */
  let activeTimer = null;
  let lastResult  = { success: false, tier: 'single', detail: {}, correctText: '' };

  function clearActiveTimers() {
    if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function animateCountUp(el, targetValue, unit) {
    if (!el) return;
    const isFloat = !Number.isInteger(targetValue);
    const fmt = v => (isFloat ? v.toFixed(2) : Math.round(v).toLocaleString()) + (unit ? ` ${unit}` : '');
    if (reducedMotion()) {
      el.textContent = fmt(targetValue);
      return;
    }
    const start = performance.now();
    const dur = 480;
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(targetValue * eased);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = fmt(targetValue);
    }
    requestAnimationFrame(step);
  }

  /* ═════════════════════════════════════════════════════════════
     ISOLATED ANSWER CHECKERS (one per type)
  ═════════════════════════════════════════════════════════════ */

  function checkClassicAnswer(challenge, selectedIndex) {
    const idx = challenge.answerIdx ?? challenge.shuffledAnswerIndex;
    return selectedIndex === idx;
  }

  function checkWhoAmIAnswer(challenge, selectedIndex, clueNumber) {
    const idx = challenge.answerIdx ?? challenge.shuffledAnswerIndex;
    const success = selectedIndex === idx;
    const tier = !success ? 'single' : clueNumber <= 2 ? 'six' : clueNumber === 3 ? 'four' : 'single';
    return { success, tier, clueNumber };
  }

  function checkHigherLowerAnswer(item, side) {
    const aVal = Number(item.a.value);
    const bVal = Number(item.b.value);
    return side === 'a' ? aVal >= bVal : bVal >= aVal;
  }

  function checkRapidOverStatement(stmt, userBool) {
    return Boolean(stmt.answer) === Boolean(userBool);
  }

  function checkOrderAnswer(challenge, userOrder) {
    const correct = challenge.correctOrder || challenge.items;
    if (!Array.isArray(userOrder) || userOrder.length !== correct.length) return false;
    return correct.every((item, i) => userOrder[i] === item);
  }

  /* ═════════════════════════════════════════════════════════════
     1. CLASSIC
  ═════════════════════════════════════════════════════════════ */
  const classicHandler = {
    meta: CHALLENGE_META.classic,

    render(challenge, container, callbacks) {
      lastResult = { success: false, tier: 'single', detail: {}, correctText: '' };
      container.hidden = true;
      container.innerHTML = '';

      const classicWrap = document.getElementById('classicContainer');
      classicWrap.hidden = false;

      document.getElementById('modalQuestion').textContent = challenge.question;
      const optionsEl = document.getElementById('modalOptions');
      optionsEl.innerHTML = '';

      const correctIdx = challenge.answerIdx ?? challenge.shuffledAnswerIndex;
      const opts = challenge.options || [];
      let answered = false;

      opts.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.dataset.index = i;
        btn.setAttribute('aria-label', `Option ${String.fromCharCode(65 + i)}: ${opt}`);
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          clearActiveTimers();
          optionsEl.querySelectorAll('.option-btn').forEach(b => { b.disabled = true; });
          const success = checkClassicAnswer(challenge, i);
          if (optionsEl.children[correctIdx]) optionsEl.children[correctIdx].classList.add('correct');
          if (!success && optionsEl.children[i]) optionsEl.children[i].classList.add('wrong');
          lastResult = {
            success,
            tier: 'single',
            detail: { selectedIndex: i },
            correctText: opts[correctIdx] || ''
          };
          callbacks.onComplete(lastResult);
        });
        optionsEl.appendChild(btn);
      });

      this.startTimer(challenge, callbacks.onTick, () => {
        if (answered) return;
        answered = true;
        optionsEl.querySelectorAll('.option-btn').forEach(b => { b.disabled = true; });
        if (optionsEl.children[correctIdx]) optionsEl.children[correctIdx].classList.add('correct');
        lastResult = {
          success: false,
          tier: 'single',
          detail: { timeout: true },
          correctText: opts[correctIdx] || ''
        };
        callbacks.onComplete({ ...lastResult, timeout: true });
      }, callbacks.initialRemaining);

      setTimeout(() => optionsEl.querySelector('.option-btn')?.focus(), 80);
    },

    startTimer(_challenge, onTick, onTimeout, initialRemaining) {
      clearActiveTimers();
      let secs = typeof initialRemaining === 'number' ? Math.max(0, Math.ceil(initialRemaining)) : CHALLENGE_META.classic.duration;
      onTick(secs, CHALLENGE_META.classic.duration);
      if (secs <= 0) { onTimeout(); return; }
      activeTimer = setInterval(() => {
        secs -= 1;
        onTick(secs, CHALLENGE_META.classic.duration);
        if (secs <= 0) { clearActiveTimers(); onTimeout(); }
      }, 1000);
    },

    stopTimer: clearActiveTimers,
    getResult: () => lastResult,

    simulateAI(challenge, difficulty) {
      const rates = { easy: 0.50, medium: 0.65, hard: 0.80, all: 0.60 };
      const success = Math.random() < (rates[difficulty] ?? 0.60);
      return { success, tier: 'single', detail: {}, delayMs: 1400 + Math.random() * 900 };
    },

    renderOpponentView(_data, container, remaining) {
      container.innerHTML = `
        <div class="oab-inner">
          <span class="oab-type">${CHALLENGE_META.classic.iconSvg} <strong>Classic</strong></span>
          <p class="oab-text">Opponent is answering…</p>
          <div class="oab-timer">${remaining}s</div>
        </div>`;
    }
  };

  /* ═════════════════════════════════════════════════════════════
     2. GOOGLY (WHO AM I?)
  ═════════════════════════════════════════════════════════════ */
  const whoamiHandler = {
    meta: CHALLENGE_META.whoami,

    render(challenge, container, callbacks) {
      lastResult = { success: false, tier: 'single', detail: { clueNumber: 5 }, correctText: '' };
      document.getElementById('classicContainer').hidden = true;
      container.hidden = false;

      const totalDur = CHALLENGE_META.whoami.duration;
      const startRem = typeof callbacks.initialRemaining === 'number' ? Math.max(0, Math.ceil(callbacks.initialRemaining)) : totalDur;
      let elapsed = totalDur - startRem;
      let revealedCount = Math.min(5, Math.floor(elapsed / 4) + 1);
      let answered = false;

      const correctIdx = challenge.answerIdx ?? challenge.shuffledAnswerIndex;
      const opts = challenge.options || [];

      container.innerHTML = `
        <div class="googly-wrap">
          <div class="googly-clue-head">
            <span class="googly-clue-count" id="googlyClueCount">Clue ${revealedCount} of 5</span>
            <span class="googly-tier-hint" id="googlyTierHint">Clue 1-2: SIX! · 3: FOUR! · 4-5: Single</span>
          </div>
          <ul class="googly-clues" id="googlyClues" aria-live="polite"></ul>
          <div class="modal-options googly-options" id="googlyOptions" role="group" aria-label="Player choices"></div>
        </div>
      `;

      const cluesEl = container.querySelector('#googlyClues');
      const countEl = container.querySelector('#googlyClueCount');
      const optsEl  = container.querySelector('#googlyOptions');

      function renderClues() {
        cluesEl.innerHTML = '';
        for (let i = 0; i < revealedCount; i++) {
          const li = document.createElement('li');
          li.className = 'googly-clue' + (i === revealedCount - 1 ? ' is-new' : '');
          li.innerHTML = `<span class="clue-num">${i + 1}</span><span>${challenge.clues[i]}</span>`;
          cluesEl.appendChild(li);
        }
        countEl.textContent = `Clue ${revealedCount} of 5`;
      }

      renderClues();

      opts.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.setAttribute('aria-label', `Guess ${opt}`);
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          clearActiveTimers();
          optsEl.querySelectorAll('.option-btn').forEach(b => { b.disabled = true; });
          const res = checkWhoAmIAnswer(challenge, i, revealedCount);
          if (optsEl.children[correctIdx]) optsEl.children[correctIdx].classList.add('correct');
          if (!res.success && optsEl.children[i]) optsEl.children[i].classList.add('wrong');
          lastResult = {
            success: res.success,
            tier: res.tier,
            detail: { clueNumber: revealedCount },
            correctText: opts[correctIdx] || ''
          };
          callbacks.onComplete(lastResult);
        });
        optsEl.appendChild(btn);
      });

      clearActiveTimers();
      let secs = startRem;
      callbacks.onTick(secs, totalDur);
      if (secs <= 0) {
        answered = true;
        optsEl.querySelectorAll('.option-btn').forEach(b => { b.disabled = true; });
        if (optsEl.children[correctIdx]) optsEl.children[correctIdx].classList.add('correct');
        lastResult = { success: false, tier: 'single', detail: { clueNumber: 5, timeout: true }, correctText: opts[correctIdx] || '' };
        callbacks.onComplete({ ...lastResult, timeout: true });
        return;
      }

      activeTimer = setInterval(() => {
        secs -= 1;
        elapsed += 1;
        const nextRev = Math.min(5, Math.floor(elapsed / 4) + 1);
        if (nextRev > revealedCount) {
          revealedCount = nextRev;
          renderClues();
        }
        callbacks.onTick(secs, totalDur);
        if (secs <= 0) {
          clearActiveTimers();
          if (answered) return;
          answered = true;
          optsEl.querySelectorAll('.option-btn').forEach(b => { b.disabled = true; });
          if (optsEl.children[correctIdx]) optsEl.children[correctIdx].classList.add('correct');
          lastResult = {
            success: false,
            tier: 'single',
            detail: { clueNumber: revealedCount, timeout: true },
            correctText: opts[correctIdx] || ''
          };
          callbacks.onComplete({ ...lastResult, timeout: true });
        }
      }, 1000);
    },

    stopTimer: clearActiveTimers,
    getResult: () => lastResult,

    simulateAI(_challenge, difficulty) {
      const rates = { easy: 0.50, medium: 0.65, hard: 0.80, all: 0.60 };
      const success = Math.random() < (rates[difficulty] ?? 0.60);
      // Weighted toward later clues (1:8%, 2:14%, 3:24%, 4:28%, 5:26%)
      const weights = [0.08, 0.14, 0.24, 0.28, 0.26];
      let r = Math.random();
      let clueNumber = 5;
      for (let i = 0; i < weights.length; i++) {
        r -= weights[i];
        if (r <= 0) { clueNumber = i + 1; break; }
      }
      const tier = !success ? 'single' : clueNumber <= 2 ? 'six' : clueNumber === 3 ? 'four' : 'single';
      return { success, tier, detail: { clueNumber }, clueNumber, delayMs: 1400 + clueNumber * 350 };
    },

    renderOpponentView(data, container, remaining) {
      const elapsed = Math.max(0, 20 - remaining);
      const cluesRevealed = Math.min(5, Math.floor(elapsed / 4) + 1);
      container.innerHTML = `
        <div class="oab-inner">
          <span class="oab-type">${CHALLENGE_META.whoami.iconSvg} <strong>Googly</strong></span>
          <p class="oab-text">Opponent is answering… (${cluesRevealed} of 5 clues revealed)</p>
          <div class="oab-timer">${remaining}s</div>
        </div>`;
    }
  };

  /* ═════════════════════════════════════════════════════════════
     3. HEAD TO HEAD (HIGHER OR LOWER)
  ═════════════════════════════════════════════════════════════ */
  const higherlowerHandler = {
    meta: CHALLENGE_META.higherlower,

    render(challenge, container, callbacks) {
      const items = Array.isArray(challenge.chain) ? challenge.chain : [challenge];
      const isChain = items.length > 1;
      let stepIdx = 0;
      let locked = false;

      lastResult = { success: false, tier: isChain ? 'four' : 'single', detail: {}, correctText: '' };
      document.getElementById('classicContainer').hidden = true;
      container.hidden = false;

      function renderStep() {
        locked = false;
        const item = items[stepIdx];
        const winnerSide = Number(item.a.value) >= Number(item.b.value) ? 'a' : 'b';
        const winnerObj  = winnerSide === 'a' ? item.a : item.b;

        container.innerHTML = `
          <div class="hl-wrap">
            ${isChain ? `<div class="hl-chain-pips" aria-label="Chain progress">${items.map((_, idx) =>
              `<span class="pip ${idx < stepIdx ? 'done' : idx === stepIdx ? 'current' : ''}"></span>`
            ).join('')}</div>` : ''}
            <p class="hl-prompt">${item.prompt}</p>
            <div class="hl-cards">
              <button type="button" class="hl-card" data-side="a" aria-label="Option A: ${item.a.label}">
                <span class="hl-tag">A</span>
                <span class="hl-name">${item.a.label}</span>
                <span class="hl-value" id="hlValA" hidden></span>
              </button>
              <span class="hl-vs" aria-hidden="true">VS</span>
              <button type="button" class="hl-card" data-side="b" aria-label="Option B: ${item.b.label}">
                <span class="hl-tag">B</span>
                <span class="hl-name">${item.b.label}</span>
                <span class="hl-value" id="hlValB" hidden></span>
              </button>
            </div>
          </div>
        `;

        const btnA = container.querySelector('[data-side="a"]');
        const btnB = container.querySelector('[data-side="b"]');
        const valA = container.querySelector('#hlValA');
        const valB = container.querySelector('#hlValB');

        function handlePick(side) {
          if (locked) return;
          locked = true;
          clearActiveTimers();
          btnA.disabled = true;
          btnB.disabled = true;

          const ok = checkHigherLowerAnswer(item, side);
          valA.hidden = false;
          valB.hidden = false;
          animateCountUp(valA, Number(item.a.value), item.unit);
          animateCountUp(valB, Number(item.b.value), item.unit);

          (winnerSide === 'a' ? btnA : btnB).classList.add('correct');
          if (!ok) (side === 'a' ? btnA : btnB).classList.add('wrong');

          if (!ok) {
            lastResult = {
              success: false,
              tier: isChain ? 'four' : 'single',
              detail: { step: stepIdx + 1 },
              correctText: `${winnerObj.label} (${winnerObj.value} ${item.unit || ''})`.trim()
            };
            setTimeout(() => callbacks.onComplete(lastResult), 700);
            return;
          }

          if (stepIdx + 1 < items.length) {
            stepIdx += 1;
            setTimeout(renderStep, 850);
          } else {
            lastResult = {
              success: true,
              tier: isChain ? 'four' : 'single',
              detail: { chain: items.length },
              correctText: ''
            };
            setTimeout(() => callbacks.onComplete(lastResult), 700);
          }
        }

        btnA.addEventListener('click', () => handlePick('a'));
        btnB.addEventListener('click', () => handlePick('b'));

        clearActiveTimers();
        const dur = CHALLENGE_META.higherlower.duration;
        let secs = (stepIdx === 0 && typeof callbacks.initialRemaining === 'number')
          ? Math.max(0, Math.ceil(callbacks.initialRemaining))
          : dur;
        callbacks.onTick(secs, dur);
        if (secs <= 0) {
          locked = true;
          btnA.disabled = true; btnB.disabled = true;
          lastResult = { success: false, tier: 'single', detail: { timeout: true }, correctText: `${winnerObj.label} (${winnerObj.value} ${item.unit || ''})`.trim() };
          callbacks.onComplete({ ...lastResult, timeout: true });
          return;
        }
        activeTimer = setInterval(() => {
          secs -= 1;
          callbacks.onTick(secs, dur);
          if (secs <= 0) {
            clearActiveTimers();
            if (locked) return;
            locked = true;
            btnA.disabled = true; btnB.disabled = true;
            valA.hidden = false; valB.hidden = false;
            animateCountUp(valA, Number(item.a.value), item.unit);
            animateCountUp(valB, Number(item.b.value), item.unit);
            (winnerSide === 'a' ? btnA : btnB).classList.add('correct');
            lastResult = {
              success: false,
              tier: 'single',
              detail: { timeout: true },
              correctText: `${winnerObj.label} (${winnerObj.value} ${item.unit || ''})`.trim()
            };
            callbacks.onComplete({ ...lastResult, timeout: true });
          }
        }, 1000);
      }

      renderStep();
    },

    stopTimer: clearActiveTimers,
    getResult: () => lastResult,

    simulateAI(challenge, difficulty) {
      const rates = { easy: 0.50, medium: 0.65, hard: 0.80, all: 0.60 };
      const isChain = Array.isArray(challenge.chain) && challenge.chain.length > 1;
      const acc = rates[difficulty] ?? 0.60;
      const success = isChain ? (Math.random() < Math.pow(acc, 1.5)) : (Math.random() < acc);
      return { success, tier: isChain ? 'four' : 'single', detail: {}, delayMs: 1400 + Math.random() * 800 };
    },

    renderOpponentView(_data, container, remaining) {
      container.innerHTML = `
        <div class="oab-inner">
          <span class="oab-type">${CHALLENGE_META.higherlower.iconSvg} <strong>Head to Head</strong></span>
          <p class="oab-text">Opponent is answering…</p>
          <div class="oab-timer">${remaining}s</div>
        </div>`;
    }
  };

  /* ═════════════════════════════════════════════════════════════
     4. RAPID OVER (TRUE / FALSE x 3)
  ═════════════════════════════════════════════════════════════ */
  const truefalseHandler = {
    meta: CHALLENGE_META.truefalse,

    render(challenge, container, callbacks) {
      const stmts = challenge.statements || [];
      let index = 0;
      let correctCount = 0;
      let locked = false;

      lastResult = { success: false, tier: 'single', detail: { score: 0 }, correctText: '' };
      document.getElementById('classicContainer').hidden = true;
      container.hidden = false;

      function renderStatement() {
        locked = false;
        const stmt = stmts[index];
        callbacks.onProgress?.({ index, correctCount });

        container.innerHTML = `
          <div class="ro-wrap">
            <div class="ro-pips" aria-label="Rapid Over progress">
              ${stmts.map((_, i) => `<span class="pip ${i < index ? 'done' : i === index ? 'current' : ''}"></span>`).join('')}
              <span class="ro-score">${correctCount} / 3 correct</span>
            </div>
            <p class="ro-statement">${stmt.statement}</p>
            <div class="ro-actions">
              <button type="button" class="ro-btn ro-true"  data-ans="true">True</button>
              <button type="button" class="ro-btn ro-false" data-ans="false">False</button>
            </div>
            <p class="ro-explain" id="roExplain" aria-live="polite" hidden></p>
          </div>
        `;

        const btns = container.querySelectorAll('.ro-btn');
        const explainEl = container.querySelector('#roExplain');

        function resolveStatement(userBool, isTimeout = false) {
          if (locked) return;
          locked = true;
          clearActiveTimers();
          btns.forEach(b => { b.disabled = true; });

          const ok = !isTimeout && checkRapidOverStatement(stmt, userBool);
          if (ok) correctCount += 1;

          const correctBtn = container.querySelector(`.ro-btn[data-ans="${stmt.answer}"]`);
          if (correctBtn) correctBtn.classList.add('correct');
          if (!ok && !isTimeout) {
            const pickedBtn = container.querySelector(`.ro-btn[data-ans="${userBool}"]`);
            if (pickedBtn) pickedBtn.classList.add('wrong');
          }

          explainEl.textContent = (ok ? 'Correct — ' : isTimeout ? 'Time out — ' : 'Wrong — ') + stmt.explanation;
          explainEl.hidden = false;
          explainEl.className = `ro-explain ${ok ? 'ok' : 'bad'}`;

          callbacks.onProgress?.({ index: index + 1, correctCount });

          setTimeout(() => {
            if (index + 1 < stmts.length) {
              index += 1;
              renderStatement();
            } else {
              const success = correctCount >= 2;
              const tier = correctCount === 3 ? 'four' : 'single';
              lastResult = {
                success,
                tier,
                detail: { score: correctCount, total: stmts.length },
                correctText: `Score: ${correctCount}/3 (need 2)`
              };
              callbacks.onComplete(lastResult);
            }
          }, 950);
        }

        btns.forEach(b => b.addEventListener('click', () => resolveStatement(b.dataset.ans === 'true', false)));

        clearActiveTimers();
        const dur = CHALLENGE_META.truefalse.duration;
        let secs = dur;
        callbacks.onTick(secs, dur);
        activeTimer = setInterval(() => {
          secs -= 1;
          callbacks.onTick(secs, dur);
          if (secs <= 0) {
            clearActiveTimers();
            resolveStatement(false, true);
          }
        }, 1000);
      }

      renderStatement();
    },

    stopTimer: clearActiveTimers,
    getResult: () => lastResult,

    simulateAI(_challenge, difficulty) {
      const rates = { easy: 0.50, medium: 0.65, hard: 0.80, all: 0.60 };
      const acc = rates[difficulty] ?? 0.60;
      let score = 0;
      for (let i = 0; i < 3; i++) if (Math.random() < acc) score++;
      const success = score >= 2;
      const tier = score === 3 ? 'four' : 'single';
      return { success, tier, detail: { score, total: 3 }, delayMs: 2100 + Math.random() * 900 };
    },

    renderOpponentView(data, container, remaining) {
      const prog = data.challengeProgress;
      const progText = prog ? ` (${Math.min(3, (prog.index || 0) + 1)}/3 · ${prog.correctCount || 0} right)` : '';
      container.innerHTML = `
        <div class="oab-inner">
          <span class="oab-type">${CHALLENGE_META.truefalse.iconSvg} <strong>Rapid Over</strong></span>
          <p class="oab-text">Opponent is answering…${progText}</p>
          <div class="oab-timer">${remaining}s</div>
        </div>`;
    }
  };

  /* ═════════════════════════════════════════════════════════════
     5. BATTING ORDER (TAP-TO-ORDER)
  ═════════════════════════════════════════════════════════════ */
  const orderHandler = {
    meta: CHALLENGE_META.order,

    render(challenge, container, callbacks) {
      const shuffled = challenge.shuffledItems || shuffleArray(challenge.correctOrder || challenge.items);
      const correct  = challenge.correctOrder || challenge.items;
      const selected = [];
      let locked = false;

      lastResult = { success: false, tier: 'four', detail: {}, correctText: correct.join(' → ') };
      document.getElementById('classicContainer').hidden = true;
      container.hidden = false;

      container.innerHTML = `
        <div class="order-wrap">
          <p class="order-prompt">${challenge.prompt}</p>
          <p class="order-axis">${challenge.axisLabel || 'Tap in order (1 → 4)'}</p>
          <div class="order-list" id="orderList" role="group" aria-label="Items to order"></div>
          <div class="order-controls">
            <button type="button" class="btn-secondary order-reset" id="orderResetBtn">Reset</button>
            <button type="button" class="btn-primary order-submit" id="orderSubmitBtn" disabled>Submit Order</button>
          </div>
        </div>
      `;

      const listEl   = container.querySelector('#orderList');
      const resetBtn = container.querySelector('#orderResetBtn');
      const subBtn   = container.querySelector('#orderSubmitBtn');

      function renderItems() {
        listEl.innerHTML = '';
        shuffled.forEach(item => {
          const rankIdx = selected.indexOf(item);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'order-item' + (rankIdx !== -1 ? ' is-picked' : '');
          btn.disabled = locked;
          btn.innerHTML = `<span class="order-rank">${rankIdx !== -1 ? rankIdx + 1 : '·'}</span><span class="order-text">${item}</span>`;
          btn.setAttribute('aria-label', rankIdx !== -1 ? `${item}, position ${rankIdx + 1}` : `Select ${item}`);
          btn.addEventListener('click', () => {
            if (locked) return;
            if (rankIdx !== -1) {
              selected.splice(rankIdx, 1);
            } else if (selected.length < 4) {
              selected.push(item);
            }
            subBtn.disabled = selected.length !== 4;
            renderItems();
          });
          listEl.appendChild(btn);
        });
      }

      renderItems();

      resetBtn.addEventListener('click', () => {
        if (locked) return;
        selected.length = 0;
        subBtn.disabled = true;
        renderItems();
      });

      function finalizeOrder(isTimeout = false) {
        if (locked) return;
        locked = true;
        clearActiveTimers();
        resetBtn.disabled = true;
        subBtn.disabled = true;

        const success = !isTimeout && checkOrderAnswer(challenge, selected);
        listEl.querySelectorAll('.order-item').forEach((btn, idx) => {
          btn.disabled = true;
          const item = shuffled[idx];
          const pickedPos = selected.indexOf(item);
          if (pickedPos !== -1) {
            btn.classList.add(correct[pickedPos] === item ? 'correct' : 'wrong');
          }
        });

        lastResult = {
          success,
          tier: 'four',
          detail: { timeout: isTimeout },
          correctText: correct.join(' → ')
        };
        callbacks.onComplete({ ...lastResult, timeout: isTimeout });
      }

      subBtn.addEventListener('click', () => finalizeOrder(false));

      clearActiveTimers();
      const totalDur = CHALLENGE_META.order.duration;
      let secs = typeof callbacks.initialRemaining === 'number' ? Math.max(0, Math.ceil(callbacks.initialRemaining)) : totalDur;
      callbacks.onTick(secs, totalDur);
      if (secs <= 0) { finalizeOrder(true); return; }
      activeTimer = setInterval(() => {
        secs -= 1;
        callbacks.onTick(secs, totalDur);
        if (secs <= 0) { clearActiveTimers(); finalizeOrder(true); }
      }, 1000);
    },

    stopTimer: clearActiveTimers,
    getResult: () => lastResult,

    simulateAI(_challenge, difficulty) {
      // Lower accuracy for Batting Order as specified
      const rates = { easy: 0.35, medium: 0.45, hard: 0.60, all: 0.45 };
      const success = Math.random() < (rates[difficulty] ?? 0.45);
      return { success, tier: 'four', detail: {}, delayMs: 2000 + Math.random() * 1000 };
    },

    renderOpponentView(_data, container, remaining) {
      container.innerHTML = `
        <div class="oab-inner">
          <span class="oab-type">${CHALLENGE_META.order.iconSvg} <strong>Batting Order</strong></span>
          <p class="oab-text">Opponent is ordering…</p>
          <div class="oab-timer">${remaining}s</div>
        </div>`;
    }
  };

  window.ChallengeRegistry = {
    classic:     classicHandler,
    whoami:      whoamiHandler,
    higherlower: higherlowerHandler,
    truefalse:   truefalseHandler,
    order:       orderHandler,
    META:        CHALLENGE_META,
    TIER_STREAK,
    TIER_LABEL,
    checkClassicAnswer,
    checkWhoAmIAnswer,
    checkHigherLowerAnswer,
    checkRapidOverStatement,
    checkOrderAnswer
  };
})();
