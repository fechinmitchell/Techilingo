// Client-side checking for the objective formats.

export function normaliseCode(s) {
  return String(s || '')
    .replace(/\s+/g, '')
    .replace(/;$/, '')
    .replace(/"/g, "'")
    .toLowerCase();
}

export function gradeSingle(question, selected) {
  return selected === question.answer;
}

export function gradeMulti(question, selected) {
  const want = [...question.answer].sort();
  const got = [...selected].sort();
  return want.length === got.length && want.every((v, i) => v === got[i]);
}

export function gradeOrder(question, orderedLines) {
  return question.lines.every((line, i) => line === orderedLines[i]);
}

export function gradeBlanks(question, values) {
  const perBlank = question.blanks.map((accepted, i) =>
    accepted.some((a) => normaliseCode(a) === normaliseCode(values[i]))
  );
  return { correct: perBlank.every(Boolean), perBlank };
}

export function shuffledLines(lines) {
  const indexed = lines.map((line, i) => ({ line, i }));
  // Shuffle until the order actually differs from the answer.
  for (let tries = 0; tries < 10; tries++) {
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    if (indexed.some((x, i) => x.i !== i)) break;
  }
  return indexed.map((x) => x.line);
}
