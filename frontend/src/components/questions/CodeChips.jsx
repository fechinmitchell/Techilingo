// Duolingo word-bank style: tap code chips to fill the gaps in a solution
// skeleton. Tap a filled gap to send its chip back to the bank.
//
// Learning mode adds the approach, a comment above key lines, a hint for the
// highlighted gap and clarifying questions to ask first. Test mode shows only
// the problem and its example, like a real interview.
import { useMemo, useState } from 'react';
import PatternCard from '../PatternCard';
import ModeToggle from '../ModeToggle';
import { useStore } from '../../lib/store';
import { prepareChips } from '../../lib/chipLevels';

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Attach each note to the first line containing its text.
function notesByLine(code, notes = []) {
  const lines = code.split('\n');
  const out = {};
  for (const [needle, text] of notes) {
    const i = lines.findIndex((l) => l.includes(needle));
    if (i >= 0 && !out[i]) out[i] = text;
  }
  return out;
}

function Example({ example }) {
  if (!example) return null;
  return (
    <div className="example">
      <div><span className="example-label">Input</span><code>{example.input}</code></div>
      <div><span className="example-label">Output</span><code>{example.output}</code></div>
      {example.explain && <p className="tiny muted">{example.explain}</p>}
    </div>
  );
}

function Clarify({ questions, title }) {
  if (!questions?.length) return null;
  return (
    <div className="clarify">
      <strong className="tiny">🙋 {title}</strong>
      <ul>{questions.map((q, i) => <li key={i}>“{q}”</li>)}</ul>
    </div>
  );
}

export default function CodeChips({ question, onAnswered }) {
  const mode = useStore((s) => s.settings.codingMode || 'learn');
  const testLevel = useStore((s) => s.settings.testLevel || 'medium');
  const level = mode === 'learn' ? 'medium' : testLevel;
  // Re-build the puzzle when the mode or blank level changes.
  return <Puzzle key={`${mode}-${level}`} question={question} onAnswered={onAnswered} learning={mode === 'learn'} level={level} />;
}

function Puzzle({ question, onAnswered, learning, level }) {
  const puzzle = useMemo(() => prepareChips(question, level), [question, level]);
  const chips = useMemo(
    () => shuffle([...puzzle.answers, ...puzzle.distractors]).map((text, id) => ({ id, text })),
    [puzzle]
  );
  const gaps = puzzle.answers.length;
  const [filled, setFilled] = useState(() => Array(gaps).fill(null)); // chip id per gap
  const [active, setActive] = useState(0); // gap the next chip goes into
  const [result, setResult] = useState(null); // per-gap correctness after checking

  const used = new Set(filled.filter((x) => x != null));
  const chipText = (id) => chips.find((c) => c.id === id)?.text;
  const notes = useMemo(() => notesByLine(puzzle.code, question.notes), [puzzle, question]);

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
    const perGap = filled.map((id, i) => chipText(id) === puzzle.answers[i]);
    setResult(perGap);
    onAnswered({ correct: perGap.every(Boolean) });
  };

  const renderLine = (line, lineIndex) => {
    const parts = line.split(/\{\{(\d+)\}\}/);
    const indent = line.match(/^\s*/)[0];
    return (
      <span key={lineIndex}>
        {learning && notes[lineIndex] && <span className="code-note">{`${indent}// ${notes[lineIndex]}\n`}</span>}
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
        {'\n'}
      </span>
    );
  };

  const hint = learning && !result && puzzle.gapMap[active] != null && question.hints?.[puzzle.gapMap[active]];

  return (
    <div>
      <ModeToggle compact />
      <Example example={question.example} />
      {learning && <Clarify questions={question.clarify} title="Ask the interviewer first" />}
      <PatternCard pattern={question.pattern} revealed={learning || !!result} />

      <pre className="code-block chips-code">
        <code>{puzzle.code.split('\n').map(renderLine)}</code>
      </pre>

      {!result && (
        <>
          {hint ? (
            <p className="gap-hint">💡 Gap {active + 1}: {hint}</p>
          ) : (
            <p className="hint">Tap a piece to drop it into the highlighted gap. Tap a filled gap to undo.</p>
          )}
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
      {result && !learning && <Clarify questions={question.clarify} title="Good questions to ask the interviewer" />}
    </div>
  );
}
