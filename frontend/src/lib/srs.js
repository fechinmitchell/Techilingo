// Spaced repetition (Leitner boxes). Questions you get wrong drop to box 0 and
// come back within the same session; ones you get right wait longer each time.
import { BOX_INTERVAL_DAYS, OPEN_PASS_SCORE, OPEN_OK_SCORE } from '../config/constants';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_BOX = BOX_INTERVAL_DAYS.length - 1;

export function reviewCard(card, { correct, score, now = Date.now() }) {
  const prev = card || { box: 0, due: now, seen: 0, correct: 0, wrong: 0 };
  let box;
  let passed;
  if (score != null) {
    // Open answers: strong → move up, okay → stay (review tomorrow-ish), weak → reset.
    if (score >= OPEN_PASS_SCORE) {
      box = Math.min(prev.seen ? prev.box + 1 : 2, MAX_BOX);
      passed = true;
    } else if (score >= OPEN_OK_SCORE) {
      box = Math.max(1, prev.box);
      passed = true;
    } else {
      box = 0;
      passed = false;
    }
  } else {
    passed = !!correct;
    // A first-time correct answer skips ahead: you already know it.
    box = passed ? Math.min(prev.seen ? prev.box + 1 : 2, MAX_BOX) : 0;
  }
  return {
    box,
    due: now + BOX_INTERVAL_DAYS[box] * DAY_MS,
    seen: prev.seen + 1,
    correct: prev.correct + (passed ? 1 : 0),
    wrong: prev.wrong + (passed ? 0 : 1),
    lastScore: score != null ? score : passed ? 100 : 0,
    lastAt: now,
  };
}

export function isDue(card, now = Date.now()) {
  return !!card && card.due <= now;
}

export function dueQuestions(questions, cards, now = Date.now()) {
  return questions
    .filter((q) => isDue(cards[q.id], now))
    .sort((a, b) => cards[a.id].due - cards[b.id].due);
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick questions for a lesson: due reviews first, then new questions in order
 * of difficulty (easy first), optionally focused on one topic.
 */
export function buildLesson({ questions, cards, section, topic, size, difficulty, set }) {
  const now = Date.now();
  const pool = questions.filter(
    (q) =>
      (section === 'review' || q.section === section) &&
      (!topic || q.topic === topic) &&
      (!difficulty || q.difficulty === difficulty) &&
      (set !== 'faang' || q.faang)
  );
  const due = dueQuestions(pool, cards, now);
  if (section === 'review') return due.slice(0, size);

  const reviewSlots = Math.min(due.length, Math.ceil(size / 2));
  const picked = due.slice(0, reviewSlots);
  const unseen = pool.filter((q) => !cards[q.id]);
  // Easy first, shuffled within each difficulty so lessons feel fresh.
  // Numbered problem lists (Top 30) keep their order within each difficulty.
  const arrange = (list) => (list.every((q) => q.order != null) ? [...list].sort((a, b) => a.order - b.order) : shuffle(list));
  const byDifficulty = [1, 2, 3].flatMap((d) => arrange(unseen.filter((q) => q.difficulty === d)));
  for (const q of byDifficulty) {
    if (picked.length >= size) break;
    picked.push(q);
  }
  // Everything seen and nothing due: practise the weakest / oldest ones again.
  if (picked.length < size) {
    const rest = pool
      .filter((q) => !picked.includes(q))
      .sort((a, b) => (cards[a.id]?.lastScore ?? 0) - (cards[b.id]?.lastScore ?? 0) || (cards[a.id]?.lastAt ?? 0) - (cards[b.id]?.lastAt ?? 0));
    picked.push(...rest.slice(0, size - picked.length));
  }
  return picked;
}
