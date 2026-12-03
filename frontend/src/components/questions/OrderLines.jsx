// Reorder lines of code. Drag on desktop, or use the arrow buttons (works on
// phones, where HTML drag and drop is not supported).
import { useMemo, useState } from 'react';
import { gradeOrder, shuffledLines } from '../../lib/grading';

export default function OrderLines({ question, onAnswered }) {
  const initial = useMemo(() => shuffledLines(question.lines).map((line, id) => ({ id, line })), [question]);
  const [items, setItems] = useState(initial);
  const [dragIndex, setDragIndex] = useState(null);
  const [checked, setChecked] = useState(false);

  const move = (from, to) => {
    if (to < 0 || to >= items.length) return;
    setItems((list) => {
      const next = [...list];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  };

  const check = () => {
    setChecked(true);
    onAnswered({ correct: gradeOrder(question, items.map((i) => i.line)) });
  };

  return (
    <div>
      <p className="hint">Put the lines in the right order. Drag them, or use the arrows.</p>
      <ol className="order-list">
        {items.map((it, i) => {
          const status = checked ? (question.lines[i] === it.line ? 'correct' : 'wrong') : '';
          return (
            <li
              key={it.id}
              className={`order-item ${status} ${dragIndex === i ? 'dragging' : ''}`}
              draggable={!checked}
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragIndex !== null && dragIndex !== i) {
                  move(dragIndex, i);
                  setDragIndex(i);
                }
              }}
              onDragEnd={() => setDragIndex(null)}
            >
              <code className="order-code">{it.line}</code>
              {!checked && (
                <span className="order-buttons">
                  <button aria-label="Move up" onClick={() => move(i, i - 1)} disabled={i === 0}>▲</button>
                  <button aria-label="Move down" onClick={() => move(i, i + 1)} disabled={i === items.length - 1}>▼</button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {checked && !items.every((it, i) => it.line === question.lines[i]) && (
        <details className="reveal" open>
          <summary>Correct order</summary>
          <pre className="code-block"><code>{question.lines.join('\n')}</code></pre>
        </details>
      )}
      {!checked && <button className="btn btn-primary btn-block" onClick={check}>Check</button>}
    </div>
  );
}
