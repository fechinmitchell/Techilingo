// Turns a Top 30 problem into a tap-to-fill puzzle at a chosen level:
// - easy:   about half the gaps are pre-filled, one decoy per gap left
// - medium: the problem as written (all gaps, all decoys)
// - hard:   every gap plus up to 3 whole key lines blanked out, all decoys
// Returns { code, answers, distractors, gapMap } where gapMap[i] is the
// original gap index (or null for a whole-line blank), used for hints.

const GAP = /\{\{(\d+)\}\}/g;

function shuffle(list, rand = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function renumber(code, keep, fillWith) {
  // keep: original gap indices that stay blank, in order of appearance
  const newIndex = new Map(keep.map((g, i) => [g, i]));
  return code.replace(GAP, (_, g) => {
    const n = Number(g);
    return newIndex.has(n) ? `{{${newIndex.get(n)}}}` : fillWith[n];
  });
}

function isKeyLine(line, index) {
  const t = line.trim();
  if (index === 0 || t.length < 6) return false; // skip the signature and tiny lines
  if (/^[})\]]+[;,)]*$/.test(t) || t.startsWith('//') || t.includes('{{')) return false;
  if (/^(function |return out;|return true;|return false;|return -1;|return \[\];)/.test(t)) return false;
  return true;
}

export function prepareChips(question, level = 'medium', rand = Math.random) {
  const { code, answers, distractors = [], notes = [] } = question;
  const all = answers.map((_, i) => i);

  if (level === 'easy' && answers.length > 1) {
    const count = Math.max(1, Math.floor(answers.length / 2));
    const keep = shuffle(all, rand).slice(0, count).sort((a, b) => a - b);
    return {
      code: renumber(code, keep, answers),
      answers: keep.map((g) => answers[g]),
      distractors: distractors.slice(0, keep.length),
      gapMap: keep,
    };
  }

  if (level === 'hard') {
    const lines = code.split('\n');
    const noted = new Set(notes.map(([needle]) => lines.findIndex((l) => l.includes(needle))));
    const candidates = lines
      .map((line, i) => ({ line, i }))
      .filter(({ line, i }) => isKeyLine(line, i))
      // Lines with a learning-mode comment matter most, then the longest.
      .sort((a, b) => (noted.has(b.i) - noted.has(a.i)) || b.line.trim().length - a.line.trim().length)
      .slice(0, 3)
      .map((c) => c.i);
    const extra = [];
    const blanked = lines.map((line, i) => {
      if (!candidates.includes(i)) return line;
      const indent = line.match(/^\s*/)[0];
      extra.push(line.trim());
      return `${indent}{{X${extra.length - 1}}}`;
    });
    // Number gaps in reading order.
    const order = [];
    const joined = blanked.join('\n').replace(/\{\{(X?\d+)\}\}/g, (_, g) => {
      order.push(g);
      return `{{${order.length - 1}}}`;
    });
    return {
      code: joined,
      answers: order.map((g) => (g.startsWith('X') ? extra[Number(g.slice(1))] : answers[Number(g)])),
      distractors,
      gapMap: order.map((g) => (g.startsWith('X') ? null : Number(g))),
    };
  }

  return { code, answers, distractors, gapMap: all };
}
