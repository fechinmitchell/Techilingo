// All progress lives in the browser (localStorage) for now. A later phase moves
// it to PostgreSQL so it syncs between phone and laptop. Use Settings → Export
// to back it up or move it between devices in the meantime.
import { useSyncExternalStore } from 'react';
import { DEFAULT_SETTINGS, XP } from '../config/constants';
import { dayKey, addDays } from './dates';
import { reviewCard } from './srs';

const KEY = 'techilingo:progress:v1';
const MAX_ATTEMPTS_PER_QUESTION = 10;

function emptyState() {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    xp: 0,
    days: {}, // 'YYYY-MM-DD' -> { xp, lessons, answered, correct, sections: { [id]: lessons } }
    cards: {}, // questionId -> { box, due, seen, correct, wrong, lastScore, lastAt }
    attempts: {}, // questionId -> [{ at, correct, score?, answer?, scores? }]
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    return { ...emptyState(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) } };
  } catch {
    return emptyState();
  }
}

let state = load();
const listeners = new Set();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable: keep in memory */
  }
}

function set(updater) {
  state = updater(state);
  save();
  listeners.forEach((l) => l());
}

export function getState() {
  return state;
}

export function useStore(selector = (s) => s) {
  return selector(useSyncExternalStore((cb) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }, () => state));
}

function todayEntry(s) {
  const key = dayKey();
  return s.days[key] || { xp: 0, lessons: 0, answered: 0, correct: 0, sections: {} };
}

/**
 * Record one answer. `result` is { correct: bool, score?: 0-100, answer?, scores? }.
 * Returns the XP earned.
 */
export function recordAnswer(question, result) {
  let earned = 0;
  set((s) => {
    const now = Date.now();
    const quality = result.score != null ? result.score : result.correct ? 100 : 0;
    const card = reviewCard(s.cards[question.id], { correct: result.correct, score: result.score, now });
    earned = result.score != null ? Math.max(XP.wrongButFinished, Math.round(result.score / 10)) : result.correct ? XP.correct : XP.wrongButFinished;
    const attempt = { at: now, correct: !!result.correct, score: quality };
    if (result.answer) attempt.answer = result.answer.slice(0, 4000);
    if (result.scores) attempt.scores = result.scores;
    const prev = s.attempts[question.id] || [];
    const day = todayEntry(s);
    return {
      ...s,
      xp: s.xp + earned,
      cards: { ...s.cards, [question.id]: card },
      attempts: { ...s.attempts, [question.id]: [...prev, attempt].slice(-MAX_ATTEMPTS_PER_QUESTION) },
      days: {
        ...s.days,
        [dayKey()]: {
          ...day,
          xp: day.xp + earned,
          answered: day.answered + 1,
          correct: day.correct + (result.correct ? 1 : 0),
        },
      },
    };
  });
  return earned;
}

export function addXp(amount) {
  set((s) => {
    const day = todayEntry(s);
    return { ...s, xp: s.xp + amount, days: { ...s.days, [dayKey()]: { ...day, xp: day.xp + amount } } };
  });
}

export function completeLesson(section) {
  set((s) => {
    const day = todayEntry(s);
    const sections = { ...(day.sections || {}), [section]: ((day.sections || {})[section] || 0) + 1 };
    return {
      ...s,
      xp: s.xp + XP.lessonBonus,
      days: { ...s.days, [dayKey()]: { ...day, xp: day.xp + XP.lessonBonus, lessons: day.lessons + 1, sections } },
    };
  });
}

export function updateSettings(patch) {
  set((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function resetProgress() {
  set((s) => ({ ...emptyState(), settings: s.settings }));
}

export function exportProgress() {
  return JSON.stringify(state, null, 2);
}

export function importProgress(json) {
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object' || !parsed.cards || !parsed.days) {
    throw new Error('That file does not look like a Techilingo backup');
  }
  set(() => ({ ...emptyState(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) } }));
}

// ---------- Derived stats ----------

export function streakInfo(s) {
  const active = (key) => (s.days[key]?.lessons || 0) > 0;
  const today = dayKey();
  let count = 0;
  let cursor = active(today) ? new Date() : addDays(new Date(), -1);
  while (active(dayKey(cursor))) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return { streak: count, doneToday: active(today) };
}

export function levelInfo(xp) {
  // Level n needs 50 * (n-1)^2 XP total: 0, 50, 200, 450, 800...
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const start = 50 * (level - 1) ** 2;
  const next = 50 * level ** 2;
  return { level, progress: (xp - start) / (next - start), toNext: next - xp };
}

export function topicStats(s, questions) {
  const stats = {};
  for (const q of questions) {
    const key = `${q.section}:${q.topic}`;
    stats[key] = stats[key] || { section: q.section, topic: q.topic, total: 0, seen: 0, attempts: 0, score: 0 };
    const t = stats[key];
    t.total++;
    const attempts = s.attempts[q.id] || [];
    if (attempts.length) t.seen++;
    // Weight recent attempts: use the last 3 for each question.
    for (const a of attempts.slice(-3)) {
      t.attempts++;
      t.score += a.score != null ? a.score : a.correct ? 100 : 0;
    }
  }
  return Object.values(stats).map((t) => ({ ...t, accuracy: t.attempts ? Math.round(t.score / t.attempts) : null }));
}

export function sectionStats(s, questions, section) {
  const qs = questions.filter((q) => q.section === section);
  const seen = qs.filter((q) => s.attempts[q.id]?.length).length;
  let total = 0;
  let n = 0;
  for (const q of qs) {
    for (const a of (s.attempts[q.id] || []).slice(-3)) {
      total += a.score != null ? a.score : a.correct ? 100 : 0;
      n++;
    }
  }
  const now = Date.now();
  const due = qs.filter((q) => s.cards[q.id] && s.cards[q.id].due <= now).length;
  return { total: qs.length, seen, accuracy: n ? Math.round(total / n) : null, due };
}
