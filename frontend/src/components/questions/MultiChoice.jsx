import { useState } from 'react';
import RichText from '../RichText';
import { gradeMulti } from '../../lib/grading';

export default function MultiChoice({ question, onAnswered }) {
  const [selected, setSelected] = useState([]);
  const [checked, setChecked] = useState(false);

  const toggle = (i) => setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
  const check = () => {
    setChecked(true);
    onAnswered({ correct: gradeMulti(question, selected) });
  };

  return (
    <div>
      <p className="hint">Select all that apply.</p>
      <div className="options">
        {question.options.map((opt, i) => {
          const isAnswer = question.answer.includes(i);
          let cls = 'option';
          if (selected.includes(i)) cls += ' selected';
          if (checked && isAnswer) cls += ' correct';
          if (checked && selected.includes(i) && !isAnswer) cls += ' wrong';
          if (checked && isAnswer && !selected.includes(i)) cls += ' missed';
          return (
            <button key={i} className={cls} disabled={checked} onClick={() => toggle(i)}>
              <span className="option-key checkbox">{selected.includes(i) ? '✓' : ''}</span>
              <RichText text={opt} className="inline" />
            </button>
          );
        })}
      </div>
      {!checked && (
        <button className="btn btn-primary btn-block" disabled={!selected.length} onClick={check}>Check</button>
      )}
    </div>
  );
}
