// Study plan: turns "interview on X, N minutes a day" into today's lessons and
// a week preview. It is recalculated every time from your progress, so weak
// sections automatically get more time.
import { LESSON_MINUTES } from '../config/constants';
import { dayKey, daysBetween, addDays } from './dates';
import { dueQuestions } from './srs';
import { topicStats, sectionStats } from './store';

const SECTIONS = ['behavioural', 'technical', 'coding'];
const BASE_WEIGHT = { behavioural: 0.3, technical: 0.35, coding: 0.35 };

function phaseFor(daysLeft) {
  if (daysLeft == null) return { id: 'open', label: 'Building the habit', detail: 'Set your interview date to get a countdown plan.' };
  if (daysLeft < 0) return { id: 'done', label: 'Interview day has passed', detail: 'Set a new date for your next interview.' };
  if (daysLeft <= 2) return { id: 'taper', label: 'Final review', detail: 'Light reviews only. Rest and rehearse your best stories.' };
  if (daysLeft <= 10) return { id: 'sharpen', label: 'Sharpen weak areas', detail: 'Focus on your lowest-scoring topics and redo past questions.' };
  return { id: 'learn', label: 'Build breadth', detail: 'Cover new questions across all sections, easy to hard.' };
}

function weights(state, questions, phase) {
  const w = {};
  for (const id of SECTIONS) {
    const st = sectionStats(state, questions, id);
    const accuracy = st.accuracy == null ? 50 : st.accuracy;
    const coverage = st.total ? st.seen / st.total : 1;
    // Weaker sections and less-covered sections get more time.
    let factor = 1 + (100 - accuracy) / 100;
    if (phase.id === 'learn') factor += (1 - coverage) * 0.8;
    w[id] = BASE_WEIGHT[id] * factor;
  }
  return w;
}

// Split `n` lessons across sections in proportion to weights (largest remainder).
function allocate(n, w) {
  const total = Object.values(w).reduce((a, b) => a + b, 0) || 1;
  const raw = SECTIONS.map((id) => ({ id, exact: (n * w[id]) / total }));
  const out = Object.fromEntries(raw.map((r) => [r.id, Math.floor(r.exact)]));
  let left = n - Object.values(out).reduce((a, b) => a + b, 0);
  raw.sort((a, b) => (b.exact % 1) - (a.exact % 1));
  for (const r of raw) {
    if (left <= 0) break;
    out[r.id]++;
    left--;
  }
  return out;
}

function weakestTopic(state, questions, section) {
  const stats = topicStats(state, questions).filter((t) => t.section === section);
  const tried = stats.filter((t) => t.accuracy != null && t.attempts >= 2).sort((a, b) => a.accuracy - b.accuracy);
  if (tried.length && tried[0].accuracy < 75) return { topic: tried[0].topic, reason: `weakest (${tried[0].accuracy}%)` };
  const untouched = stats.filter((t) => t.seen < t.total).sort((a, b) => a.seen / a.total - b.seen / b.total);
  if (untouched.length) return { topic: untouched[0].topic, reason: 'new material' };
  return null;
}

export function buildPlan(state, questions) {
  const { interviewDate, minutesPerDay } = state.settings;
  const today = dayKey();
  const daysLeft = interviewDate ? daysBetween(today, interviewDate) : null;
  const phase = phaseFor(daysLeft);

  const due = dueQuestions(questions, state.cards).length;
  const reviewLessons = due ? Math.min(2, Math.ceil(due / 6)) : 0;
  let minutes = Math.max(5, minutesPerDay || 20);
  if (phase.id === 'taper') minutes = Math.min(minutes, 15);
  minutes -= reviewLessons * LESSON_MINUTES.review;
  const newLessons = Math.max(phase.id === 'taper' ? 0 : 1, Math.round(minutes / 6.5));

  const w = weights(state, questions, phase);
  const counts = allocate(newLessons, w);
  const doneToday = state.days[today]?.sections || {};

  const tasks = [];
  if (reviewLessons) {
    tasks.push({ section: 'review', count: reviewLessons, done: Math.min(doneToday.review || 0, reviewLessons), note: `${due} question${due === 1 ? '' : 's'} due for review` });
  }
  for (const id of SECTIONS) {
    if (!counts[id]) continue;
    const focus = weakestTopic(state, questions, id);
    tasks.push({
      section: id,
      count: counts[id],
      done: Math.min(doneToday[id] || 0, counts[id]),
      topic: focus?.topic || null,
      note: focus ? `Focus: ${focus.topic.replace(/-/g, ' ')} (${focus.reason})` : null,
    });
  }

  // Simple week preview: rotate the heaviest sections across days.
  const week = [];
  const order = [...SECTIONS].sort((a, b) => w[b] - w[a]);
  for (let i = 0; i < 7; i++) {
    const key = dayKey(addDays(new Date(), i));
    const left = interviewDate ? daysBetween(key, interviewDate) : null;
    if (left != null && left < 0) break;
    const p = phaseFor(left);
    week.push({
      key,
      phase: p.id,
      focus: p.id === 'taper' ? ['review'] : [order[i % 3], order[(i + 1) % 3]],
      isInterview: left === 0,
    });
  }

  const totalLessons = tasks.reduce((a, t) => a + t.count, 0);
  const doneLessons = tasks.reduce((a, t) => a + t.done, 0);
  return { daysLeft, phase, tasks, week, totalLessons, doneLessons, due };
}
