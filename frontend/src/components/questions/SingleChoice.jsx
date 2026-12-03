import { useState } from 'react';
import RichText from '../RichText';
import { gradeSingle } from '../../lib/grading';

export default function SingleChoice({ question, onAnswered, locked }) {
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);

  const check = () => {
    setChecked(true);
    onAnswered({ correct: gradeSingle(question, selected) });
  };

  return (
    <div>
      <div className="options">
        {question.options.map((opt, i) => {
          let cls = 'option';
          if (selected === i) cls += ' selected';
          if (checked && i === question.answer) cls += ' correct';
          if (checked && selected === i && i !== question.answer) cls += ' wrong';
          return (
            <button key={i} className={cls} disabled={checked || locked} onClick={() => setSelected(i)}>
              <span className="option-key">{i + 1}</span>
              <RichText text={opt} className="inline" />
            </button>
          );
        })}
      </div>
      {!checked && (
        <button className="btn btn-primary btn-block" disabled={selected == null} onClick={check}>Check</button>
      )}
    </div>
  );
}
