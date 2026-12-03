// Duolingo word-bank style: tap code chips to fill the gaps in a solution
// skeleton. Tap a filled gap to send its chip back to the bank.
import { useMemo, useState } from 'react';
import PatternCard from '../PatternCard';

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function CodeChips({ question, onAnswered }) {
  const chips = useMemo(
    () => shuffle([...question.answers, ...(question.distractors || [])]).map((text, id) => ({ id, text })),
    [question]
  );
  const gaps = question.answers.length;
  const [filled, setFilled] = useState(() => Array(gaps).fill(null)); // chip id per gap
  const [active, setActive] = useState(0); // gap that the next chip goes into
  const [result, setResult] = useState(null); // per-gap correctness after checking

  const used = new Set(filled.filter((x) => x != null));
  const chipText = (id) => chips.find((c) => c.id === id)?.text;

  const nextEmpty = (list, from) => {
    for (let k = 0; k < gaps; k++) {
      const i = (from + k) % gaps;
      if (list[i] == null) return i;
    }
    return from;
  };

  const place = (chipId) => {
    if (result) return;
    const target = filled[active] == null ? active : nextEmpty(filled, active);
    const next = [...filled];
    next[target] = chipId;
    setFilled(next);
    setActive(nextEmpty(next, target));
  };

  const clearGap = (i) => {
    if (result) return;
    setFilled((f) => f.map((x, j) => (j === i ? null : x)));
    setActive(i);
  };

  const check = () => {
    const perGap = filled.map((id, i) => chipText(id) === question.answers[i]);
    setResult(perGap);
    onAnswered({ correct: perGap.every(Boolean) });
  };

  const parts = question.code.split(/\{\{(\d+)\}\}/);

  return (
    <div>
      <PatternCard pattern={question.pattern} revealed={!!result} />
      <pre className="code-block chips-code">
        <code>
          {parts.map((part, k) => {
            if (k % 2 === 0) return <span key={k}>{part}</span>;
            const i = Number(part);
            const text = filled[i] != null ? chipText(filled[i]) : null;
            let cls = 'gap';
            if (text) cls += ' filled';
            if (!result && active === i) cls += ' active';
            if (result) cls += result[i] ? ' correct' : ' wrong';
            return (
              <button key={k} className={cls} onClick={() => (text ? clearGap(i) : setActive(i))} disabled={!!result} aria-label={`Gap ${i + 1}`}>
                {text || `  ${i + 1}  `}
              </button>
            );
          })}
        </code>
      </pre>

      {!result && (
        <>
          <p className="hint">Tap a piece to drop it into the highlighted gap. Tap a filled gap to undo.</p>
          <div className="chip-bank">
            {chips.map((c) => (
              <button key={c.id} className={`code-chip ${used.has(c.id) ? 'used' : ''}`} disabled={used.has(c.id)} onClick={() => place(c.id)}>
                {c.text}
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-block" disabled={filled.some((x) => x == null)} onClick={check}>Check</button>
        </>
      )}

      {result && !result.every(Boolean) && (
        <details className="reveal" open>
          <summary>Correct solution</summary>
          <pre className="code-block"><code>{question.code.replace(/\{\{(\d+)\}\}/g, (_, i) => question.answers[Number(i)])}</code></pre>
        </details>
      )}
    </div>
  );
}
