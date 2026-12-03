// Choose how to practise coding: the default easy → hard path, the Top 30
// common FAANG problems, or one difficulty level.
import { Link } from 'react-router-dom';
import { useBank } from '../lib/bank';
import { useStore } from '../lib/store';
import ModeToggle from '../components/ModeToggle';

function progress(state, qs) {
  const seen = qs.filter((q) => state.attempts[q.id]?.length).length;
  const solved = qs.filter((q) => (state.attempts[q.id] || []).some((a) => a.correct)).length;
  return { total: qs.length, seen, solved };
}

export default function CodingMenu() {
  const { bank } = useBank();
  const state = useStore();
  const coding = bank.questions.filter((q) => q.section === 'coding');
  const faang = coding.filter((q) => q.faang).sort((a, b) => a.order - b.order);

  const options = [
    { to: '/lesson/coding', icon: '🧭', title: 'Learning path', desc: 'Easy first, then medium, then hard. Mistakes come back for review.', qs: coding, accent: 'var(--green)' },
    { to: '/lesson/coding?set=faang', icon: '🏆', title: 'Top 30 common FAANG problems', desc: 'Two Sum, Merge Intervals, Number of Islands… fill in the solution and learn the pattern behind it.', qs: faang, accent: 'var(--orange)' },
    { to: '/lesson/coding?difficulty=1', icon: '🟢', title: 'Easy', desc: 'Warm-ups and the building blocks.', qs: coding.filter((q) => q.difficulty === 1), accent: 'var(--green)' },
    { to: '/lesson/coding?difficulty=2', icon: '🟠', title: 'Medium', desc: 'Where most interview questions sit.', qs: coding.filter((q) => q.difficulty === 2), accent: 'var(--orange)' },
    { to: '/lesson/coding?difficulty=3', icon: '🔴', title: 'Hard', desc: 'DP, graphs and the trickier twists.', qs: coding.filter((q) => q.difficulty === 3), accent: 'var(--red)' },
  ];

  return (
    <div>
      <Link to="/" className="tiny muted">‹ Back</Link>
      <h2>💻 Coding</h2>
      <ModeToggle />
      <p className="tiny muted mode-explain">
        {(state.settings.codingMode || 'learn') === 'learn'
          ? 'Learning mode: the approach, comments on the code, a hint for each gap and questions to ask the interviewer.'
          : 'Test mode: just the problem and an example, like a real interview. Explanations appear after you answer.'}
      </p>
      <div className="section-list">
        {options.map((o) => {
          const p = progress(state, o.qs);
          return (
            <Link key={o.to} to={o.to} className="section-card" style={{ '--accent': o.accent }}>
              <span className="section-emoji" aria-hidden>{o.icon}</span>
              <div className="grow">
                <strong>{o.title}</strong>
                <p className="muted tiny">{o.desc}</p>
                <div className="track thin"><div className="fill" style={{ width: `${(p.solved / (p.total || 1)) * 100}%`, background: 'var(--accent)' }} /></div>
                <p className="tiny muted">{p.solved}/{p.total} solved</p>
              </div>
            </Link>
          );
        })}
      </div>

      <h3 className="section-title">Top 30 list</h3>
      <div className="card problem-list">
        {faang.map((q) => {
          const attempts = state.attempts[q.id] || [];
          const solved = attempts.some((a) => a.correct);
          return (
            <div key={q.id} className="problem-row">
              <span className={`problem-status ${solved ? 'solved' : attempts.length ? 'tried' : ''}`}>{solved ? '✓' : q.order}</span>
              <span className="grow">{q.title}</span>
              <span className="tiny muted">{q.pattern.label}</span>
              <span className={`diff d${q.difficulty}`}>{['', 'E', 'M', 'H'][q.difficulty]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
