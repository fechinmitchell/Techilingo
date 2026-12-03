// Rule-based answer review. No AI calls: this lets the app be tested end to end
// before a Claude API key is added. The response shape is what the frontend
// expects, so a later Claude-backed version only has to return the same fields.

const FILLERS = [
  'um', 'uh', 'erm', 'er', 'like', 'you know', 'basically', 'actually', 'literally',
  'sort of', 'kind of', 'i mean', 'so yeah', 'right?',
];

const HEDGES = [
  'i think', 'i guess', 'maybe', 'probably', 'not sure', 'i suppose', 'kind of',
  'sort of', 'hopefully', 'i believe', 'perhaps', 'might',
];

const STAR = {
  situation: {
    label: 'Situation',
    hint: 'Set the scene in one or two sentences: where you were, the team, and what was going on.',
    terms: ['when i was', 'at my', 'at the time', 'in my previous', 'in my last', 'our team', 'the project', 'we were', 'there was', 'context', 'situation', 'working at', 'working on', 'last year', 'company'],
  },
  task: {
    label: 'Task',
    hint: 'Say what you specifically were responsible for, or what had to be achieved.',
    terms: ['my role', 'i was responsible', 'responsible for', 'i needed to', 'i had to', 'my task', 'the goal', 'goal was', 'i was asked', 'my job', 'needed to', 'objective', 'deadline', 'challenge was'],
  },
  action: {
    label: 'Action',
    hint: 'Describe the steps YOU took, using "I" rather than "we", and why you chose them.',
    terms: ['i decided', 'i built', 'i led', 'i created', 'i wrote', 'i proposed', 'i set up', 'i organised', 'i organized', 'i spoke', 'i talked', 'i reached out', 'i implemented', 'i designed', 'i started', 'i worked', 'i introduced', 'i suggested', 'i scheduled', 'i analysed', 'i analyzed', 'i refactored', 'i migrated', 'i investigated', 'i focused', 'i prioritised', 'i prioritized', 'so i', 'first i', 'then i'],
  },
  result: {
    label: 'Result',
    hint: 'Finish with the outcome, ideally a number (time saved, % improvement, users), and what you learned.',
    terms: ['as a result', 'result', 'outcome', 'in the end', 'eventually', 'reduced', 'increased', 'improved', 'saved', 'delivered', 'launched', 'shipped', 'learned', 'learnt', 'which meant', 'led to', 'cut', 'grew', '%', 'percent'],
  },
};

const GENERIC_FOLLOW_UPS = {
  behavioural: [
    'Why did you choose that approach over the alternatives?',
    'What would you do differently if you faced that situation again?',
    'How did the other people involved react to what you did?',
    'What did you personally learn from that experience?',
    'How did you measure whether it was a success?',
  ],
  technical: [
    'Can you give me a concrete example of where you have used that?',
    'What are the trade-offs of that approach?',
    'How would that change at much larger scale?',
    'What could go wrong with that in production?',
  ],
  coding: [
    'What is the time and space complexity of that approach?',
    'How would you handle an empty input or very large input?',
    'Is there a way to do it with less memory?',
    'How would you test this?',
  ],
};

const IDEAL_SECONDS = { min: 60, max: 120 };
const WORDS_PER_MINUTE = 140;

function lower(s) {
  return ` ${String(s).toLowerCase().replace(/\s+/g, ' ')} `;
}

function countOccurrences(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^a-z])${escaped}(?=[^a-z]|$)`, 'g');
  return (text.match(re) || []).length;
}

function splitSentences(text) {
  return String(text)
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function wordCount(text) {
  return (String(text).match(/[A-Za-z0-9'’%-]+/g) || []).length;
}

function clamp(n, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

function pick(list, seed) {
  if (!list || !list.length) return null;
  return list[Math.abs(seed) % list.length];
}

function deliveryStats(answer, durationSec) {
  const text = lower(answer);
  const words = wordCount(answer);
  const fillerCounts = {};
  let fillerTotal = 0;
  for (const f of FILLERS) {
    const c = countOccurrences(text, f);
    if (c) {
      fillerCounts[f] = c;
      fillerTotal += c;
    }
  }
  const hedgeTotal = HEDGES.reduce((n, h) => n + countOccurrences(text, h), 0);
  const seconds = durationSec || Math.round((words / WORDS_PER_MINUTE) * 60);
  const wpm = durationSec ? Math.round(words / (durationSec / 60)) : null;
  return {
    words,
    seconds,
    estimated: !durationSec,
    wpm,
    fillerTotal,
    fillerCounts,
    fillerRate: words ? fillerTotal / words : 0,
    hedgeTotal,
  };
}

function classifySentence(sentence) {
  const s = lower(sentence);
  let best = null;
  let bestHits = 0;
  for (const [key, part] of Object.entries(STAR)) {
    const hits = part.terms.reduce((n, t) => n + (s.includes(t) ? 1 : 0), 0);
    if (hits > bestHits) {
      best = key;
      bestHits = hits;
    }
  }
  return best;
}

function reviewStar(answer) {
  const sentences = splitSentences(answer);
  const grouped = { situation: [], task: [], action: [], result: [] };
  let last = 'situation';
  sentences.forEach((sentence, i) => {
    const kind = classifySentence(sentence) || (i === 0 ? 'situation' : last);
    grouped[kind].push(sentence);
    last = kind;
  });
  const text = lower(answer);
  const iCount = countOccurrences(text, 'i') + countOccurrences(text, "i'm") + countOccurrences(text, "i've");
  const weCount = countOccurrences(text, 'we') + countOccurrences(text, 'our');
  const hasNumber = /\d/.test(answer);
  const present = Object.keys(grouped).filter((k) => grouped[k].length);
  return { grouped, present, iCount, weCount, hasNumber };
}

function reviewKeyPoints(answer, keyPoints) {
  const text = lower(answer);
  const covered = [];
  const missed = [];
  for (const kp of keyPoints || []) {
    const hit = kp.terms.some((t) => text.includes(t.toLowerCase()));
    (hit ? covered : missed).push(kp.point);
  }
  return { covered, missed };
}

function lengthVerdict(stats, section) {
  // Coding explanations and technical answers can be a bit shorter than stories.
  const min = section === 'behavioural' ? IDEAL_SECONDS.min : 30;
  const max = IDEAL_SECONDS.max + (section === 'behavioural' ? 0 : 30);
  if (stats.seconds < min) return { flag: 'too_short', min, max };
  if (stats.seconds > max) return { flag: 'too_long', min, max };
  return { flag: 'ok', min, max };
}

function reviewAnswer({ question, answer, durationSec, followUp }) {
  const section = question.section;
  const stats = deliveryStats(answer, durationSec);
  const length = lengthVerdict(stats, section);
  const strengths = [];
  const improvements = [];

  // Content score
  let content;
  let structure;
  let star = null;
  let keyPoints = null;

  if (section === 'behavioural' && !followUp) {
    star = reviewStar(answer);
    const parts = star.present.length;
    structure = clamp((parts / 4) * 100);
    content = 40 + parts * 10;
    if (star.hasNumber) content += 10;
    else improvements.push('Add a measurable result (a number, percentage or time saved). It makes the story far more convincing.');
    if (star.iCount >= star.weCount) content += 10;
    else improvements.push(`You said "we" ${star.weCount} times and "I" ${star.iCount} times. Interviewers want to know what YOU did.`);
    content = clamp(content);
    for (const key of Object.keys(STAR)) {
      if (!star.grouped[key].length) improvements.push(`Missing ${STAR[key].label}: ${STAR[key].hint}`);
    }
    if (parts === 4) strengths.push('Your answer covers all four parts of STAR.');
    if (star.hasNumber) strengths.push('You backed up the result with a number.');
  } else {
    keyPoints = reviewKeyPoints(answer, question.keyPoints);
    const total = (question.keyPoints || []).length || 1;
    content = clamp((keyPoints.covered.length / total) * 100);
    const sentences = splitSentences(answer).length;
    const signposts = ['first', 'second', 'then', 'finally', 'because', 'trade-off', 'tradeoff', 'for example', 'however', 'so that']
      .filter((w) => lower(answer).includes(w)).length;
    structure = clamp(40 + Math.min(sentences, 6) * 5 + signposts * 8);
    if (keyPoints.covered.length) strengths.push(`You mentioned: ${keyPoints.covered.join('; ')}.`);
    if (keyPoints.missed.length) improvements.push(`Consider covering: ${keyPoints.missed.join('; ')}.`);
    if (signposts < 2) improvements.push('Signpost your answer ("First…", "The trade-off is…", "For example…") so it is easy to follow.');
  }

  // Clarity: filler words and very long sentences hurt.
  const sentences = splitSentences(answer);
  const avgSentence = sentences.length ? stats.words / sentences.length : stats.words;
  let clarity = 100 - stats.fillerRate * 400 - Math.max(0, avgSentence - 25) * 2;
  if (length.flag !== 'ok') clarity -= 15;
  clarity = clamp(clarity);
  if (stats.fillerTotal >= 3) {
    const top = Object.entries(stats.fillerCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([w, c]) => `"${w}" ×${c}`).join(', ');
    improvements.push(`Cut filler words (${top}). A short pause sounds more confident.`);
  } else if (stats.words > 30) {
    strengths.push('Very few filler words.');
  }
  if (avgSentence > 30) improvements.push('Some sentences are very long. Break them up so each one makes a single point.');

  // Confidence: hedging language.
  const confidence = clamp(95 - stats.hedgeTotal * 12 - (length.flag === 'too_short' ? 15 : 0));
  if (stats.hedgeTotal >= 2) improvements.push(`You hedged ${stats.hedgeTotal} times ("I think", "maybe"…). State things directly.`);

  if (length.flag === 'too_short') {
    improvements.unshift(`Too short: about ${stats.seconds}s. Aim for ${length.min}–${length.max}s with more detail.`);
  } else if (length.flag === 'too_long') {
    improvements.unshift(`Too long: about ${stats.seconds}s. Aim for under ${length.max}s; trim the set-up and keep the result.`);
  } else {
    strengths.push(`Good length (about ${stats.seconds}s).`);
  }

  const scores = { content, clarity, structure, confidence };
  const lengthPenalty = length.flag === 'ok' ? 0 : 10;
  const overall = clamp(content * 0.4 + structure * 0.25 + clarity * 0.2 + confidence * 0.15 - lengthPenalty);

  const seed = stats.words + answer.length;
  const nextFollowUp = followUp
    ? null
    : pick(question.followUps && question.followUps.length ? question.followUps : GENERIC_FOLLOW_UPS[section], seed);

  return {
    engine: 'rules',
    overall,
    scores,
    verdict: overall >= 80 ? 'Strong answer' : overall >= 60 ? 'Decent, with room to improve' : 'Needs work',
    strengths: strengths.slice(0, 4),
    improvements: improvements.slice(0, 5),
    delivery: {
      words: stats.words,
      seconds: stats.seconds,
      estimated: stats.estimated,
      wpm: stats.wpm,
      lengthFlag: length.flag,
      fillerTotal: stats.fillerTotal,
      fillerCounts: stats.fillerCounts,
      hedgeTotal: stats.hedgeTotal,
    },
    star: star
      ? Object.fromEntries(Object.entries(star.grouped).map(([k, v]) => [k, { label: STAR[k].label, sentences: v, hint: STAR[k].hint }]))
      : null,
    keyPoints,
    modelAnswer: question.modelAnswer || null,
    followUp: nextFollowUp,
  };
}

module.exports = { reviewAnswer, deliveryStats };
