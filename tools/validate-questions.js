/**
 * tools/validate-questions.js
 *
 * Validates questions.js and any category files under /questions/*.js:
 *  - Valid format (question, 4 options, valid answerIndex, difficulty, category)
 *  - Unique IDs (when present)
 *  - No duplicate options within a question
 *  - No duplicate or near-duplicate normalized question text
 *  - Banned stale words ("current", "latest", "reigning", "recent", "now")
 *  - Prints counts per category and difficulty
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BANNED_RE = /\b(current|currently|latest|reigning|recent|recently|right now)\b/i;

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadBank() {
  const qPath = path.join(ROOT, 'questions.js');
  const code = fs.readFileSync(qPath, 'utf8');
  const fn = new Function(code + '; return QUESTION_BANK;');
  const bank = fn();

  const catDir = path.join(ROOT, 'questions');
  if (fs.existsSync(catDir)) {
    for (const file of fs.readdirSync(catDir).filter(f => f.endsWith('.js'))) {
      const cCode = fs.readFileSync(path.join(catDir, file), 'utf8');
      const register = new Function('QUESTION_BANK', cCode);
      register(bank);
    }
  }
  return bank;
}

function validate() {
  const bank = loadBank();
  const errors = [];
  const seenIds = new Set();
  const seenQuestions = new Map();
  const counts = {};

  bank.forEach((q, idx) => {
    const label = q.id || `#${idx}`;
    if (!q.question || typeof q.question !== 'string') errors.push(`${label}: missing question string`);
    if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`${label}: must have 4 options`);
    if (typeof q.answerIndex !== 'number' || q.answerIndex < 0 || q.answerIndex >= (q.options?.length || 0)) {
      errors.push(`${label}: invalid answerIndex`);
    }
    if (!['easy', 'medium', 'hard'].includes(q.difficulty)) errors.push(`${label}: invalid difficulty "${q.difficulty}"`);
    if (!q.category || typeof q.category !== 'string') errors.push(`${label}: missing category`);

    if (q.id) {
      if (seenIds.has(q.id)) errors.push(`${label}: duplicate id`);
      seenIds.add(q.id);
    }

    if (Array.isArray(q.options)) {
      const optSet = new Set(q.options.map(o => normalizeText(o)));
      if (optSet.size !== q.options.length) errors.push(`${label}: duplicate options`);
    }

    const norm = normalizeText(q.question);
    if (seenQuestions.has(norm)) {
      errors.push(`${label}: duplicate/near-duplicate of ${seenQuestions.get(norm)}`);
    } else {
      seenQuestions.set(norm, label);
    }

    if (BANNED_RE.test(q.question)) {
      errors.push(`${label}: contains banned stale word in "${q.question}"`);
    }

    counts[q.category] = counts[q.category] || { easy: 0, medium: 0, hard: 0, total: 0 };
    if (counts[q.category][q.difficulty] !== undefined) counts[q.category][q.difficulty]++;
    counts[q.category].total++;
  });

  console.log(`Total questions: ${bank.length}`);
  console.table(counts);
  if (errors.length) {
    console.error(`Validation failed with ${errors.length} error(s):`);
    errors.forEach(e => console.error(' -', e));
    process.exit(1);
  }
  console.log('All questions valid!');
}

validate();
