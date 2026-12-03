// Explains which building blocks a problem combines ("part 1 is a hash map,
// part 2 is sorting"). The step-by-step approach stays hidden until you ask
// for a hint or finish the question.
import { useState } from 'react';

export default function PatternCard({ pattern, revealed }) {
  const [hint, setHint] = useState(false);
  if (!pattern) return null;
  const open = revealed || hint;
  return (
    <div className="pattern-card">
      <div className="pattern-head">
        <span className="pattern-label">🧩 {pattern.label}</span>
        <span className="tiny muted">{pattern.complexity}</span>
      </div>
      <p className="tiny">{pattern.why}</p>
      {open ? (
        <ol className="pattern-parts">
          {pattern.parts.map((part, i) => <li key={i}>{part}</li>)}
        </ol>
      ) : (
        <button className="btn btn-link tiny" onClick={() => setHint(true)}>Show the approach (hint)</button>
      )}
    </div>
  );
}
