// Checks that every Top 30 problem still rebuilds its exact solution at each blank level.
// Run with: npm run check:levels
import { prepareChips } from '../frontend/src/lib/chipLevels.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const problems = require('../backend/src/data/problems.js');
let bad = 0;
for (const q of problems) {
  for (const level of ['easy', 'medium', 'hard']) {
    const p = prepareChips(q, level);
    const gaps = (p.code.match(/\{\{\d+\}\}/g) || []).length;
    const filled = p.code.replace(/\{\{(\d+)\}\}/g, (_, i) => p.answers[Number(i)]);
    const orig = q.code.replace(/\{\{(\d+)\}\}/g, (_, i) => q.answers[Number(i)]);
    if (gaps !== p.answers.length || filled !== orig) { bad++; console.log('BAD', q.id, level, gaps, p.answers.length); }
  }
}
if (bad) process.exit(1);
console.log('OK: easy, medium and hard puzzles all rebuild each correct solution');
