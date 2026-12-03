import { useState } from 'react';
import { gradeBlanks } from '../../lib/grading';

export default function FillBlank({ question, onAnswered }) {
  const parts = question.code.split('___');
  const [values, setValues] = useState(() => question.blanks.map(() => ''));
  const [result, setResult] = useState(null);

  const check = () => {
    const r = gradeBlanks(question, values);
    setResult(r);
    onAnswered({ correct: r.correct });
  };

  return (
    <div>
      <p className="hint">Type the missing code in each blank.</p>
      <pre className="code-block blanks">
        <code>
          {parts.map((part, i) => (
            <span key={i}>
              {part}
              {i < parts.length - 1 && (
                <input
                  className={`blank ${result ? (result.perBlank[i] ? 'correct' : 'wrong') : ''}`}
                  value={values[i]}
                  disabled={!!result}
                  size={Math.max(6, values[i].length + 1)}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label={`Blank ${i + 1}`}
                  onChange={(e) => setValues((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                  onKeyDown={(e) => e.key === 'Enter' && values.every((v) => v.trim()) && !result && check()}
                />
              )}
            </span>
          ))}
        </code>
      </pre>
      {result && !result.correct && (
        <p className="hint">
          Accepted answers: {question.blanks.map((b, i) => <code key={i}>{b[0]}</code>).reduce((a, b) => [a, ', ', b])}
        </p>
      )}
      {!result && (
        <button className="btn btn-primary btn-block" disabled={!values.every((v) => v.trim())} onClick={check}>Check</button>
      )}
    </div>
  );
}
