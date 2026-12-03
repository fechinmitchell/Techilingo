// Renders question text with ```code blocks``` and `inline code`.
import { Fragment } from 'react';

function Inline({ text }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export default function RichText({ text, className = '' }) {
  const blocks = String(text).split(/```(?:\w+)?\n?([\s\S]*?)```/g);
  return (
    <div className={`rich ${className}`}>
      {blocks.map((b, i) =>
        i % 2 === 1 ? (
          <pre key={i} className="code-block"><code>{b.replace(/\n$/, '')}</code></pre>
        ) : (
          b.trim() && b.trim().split(/\n{2,}/).map((para, j) => <p key={`${i}-${j}`}><Inline text={para} /></p>)
        )
      )}
    </div>
  );
}
