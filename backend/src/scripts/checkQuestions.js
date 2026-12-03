// Sanity checks for the question bank: unique ids and well-formed answers.
// Run with: npm run check:questions (from the repo root)
const path = require('path');
const { allQuestions, SECTIONS } = require(path.join(__dirname, '..', 'data', 'questions'));

const sectionIds = new Set(SECTIONS.map((s) => s.id));
const seen = new Set();
const errors = [];

for (const q of allQuestions) {
  const where = q.id || '(missing id)';
  if (!q.id) errors.push(`${where}: missing id`);
  if (seen.has(q.id)) errors.push(`${where}: duplicate id`);
  seen.add(q.id);
  if (!sectionIds.has(q.section)) errors.push(`${where}: unknown section ${q.section}`);
  if (![1, 2, 3].includes(q.difficulty)) errors.push(`${where}: difficulty must be 1–3`);
  if (!q.prompt) errors.push(`${where}: missing prompt`);
  switch (q.format) {
    case 'single':
      if (!Array.isArray(q.options) || !Number.isInteger(q.answer) || !q.options[q.answer]) errors.push(`${where}: bad single answer`);
      break;
    case 'multi':
      if (!Array.isArray(q.options) || !Array.isArray(q.answer) || !q.answer.every((i) => q.options[i])) errors.push(`${where}: bad multi answer`);
      break;
    case 'order':
      if (!Array.isArray(q.lines) || q.lines.length < 3) errors.push(`${where}: order needs at least 3 lines`);
      break;
    case 'blank': {
      const count = (q.code.match(/___/g) || []).length;
      if (!Array.isArray(q.blanks) || q.blanks.length !== count) errors.push(`${where}: ${count} blanks in code but ${q.blanks && q.blanks.length} answers`);
      break;
    }
    case 'chips': {
      const slots = (q.code.match(/\{\{\d+\}\}/g) || []).length;
      if (!Array.isArray(q.answers) || q.answers.length !== slots) errors.push(`${where}: ${slots} gaps but ${q.answers && q.answers.length} answers`);
      for (let i = 0; i < slots; i++) if (!q.code.includes(`{{${i}}}`)) errors.push(`${where}: missing gap {{${i}}}`);
      const all = [...(q.answers || []), ...(q.distractors || [])];
      if (new Set(all).size !== all.length) errors.push(`${where}: duplicate chip text`);
      if (!q.pattern || !q.pattern.why || !q.pattern.parts) errors.push(`${where}: missing pattern explainer`);
      if (q.faang) {
        if (!q.example || !q.example.input || !q.example.output) errors.push(`${where}: missing example`);
        if (!Array.isArray(q.clarify) || !q.clarify.length) errors.push(`${where}: missing clarifying questions`);
        if (!Array.isArray(q.hints) || q.hints.length !== slots) errors.push(`${where}: ${slots} gaps but ${q.hints && q.hints.length} hints`);
        const lines = q.code.split('\n');
        for (const [needle] of q.notes || []) {
          if (!lines.some((l) => l.includes(needle))) errors.push(`${where}: note "${needle}" matches no line`);
        }
      }
      break;
    }
    case 'open':
      if (q.section !== 'behavioural' && (!Array.isArray(q.keyPoints) || !q.keyPoints.length)) errors.push(`${where}: open question needs keyPoints`);
      break;
    default:
      errors.push(`${where}: unknown format ${q.format}`);
  }
}

const counts = {};
for (const q of allQuestions) {
  counts[q.section] = counts[q.section] || { total: 0, 1: 0, 2: 0, 3: 0 };
  counts[q.section].total++;
  counts[q.section][q.difficulty]++;
}
console.table(counts);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${allQuestions.length} questions`);
