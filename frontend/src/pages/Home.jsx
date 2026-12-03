import { Link } from 'react-router-dom';
import { useBank } from '../lib/bank';
import { levelInfo, sectionStats, streakInfo, useStore } from '../lib/store';
import { buildPlan } from '../lib/plan';
import { dayKey } from '../lib/dates';
import { SECTION_COLORS } from '../config/constants';

function GoalRing({ value, goal }) {
  const pct = Math.min(1, value / goal);
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" className="goal-ring" aria-label={`${value} of ${goal} XP today`}>
      <circle cx="32" cy="32" r={r} className="ring-bg" />
      <circle cx="32" cy="32" r={r} className="ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 32 32)" />
      <text x="32" y="37" textAnchor="middle">{pct >= 1 ? '✓' : `${Math.round(pct * 100)}%`}</text>
    </svg>
  );
}

export default function Home() {
  const { bank } = useBank();
  const state = useStore();
  const { streak, doneToday } = streakInfo(state);
  const { level, progress, toNext } = levelInfo(state.xp);
  const todayXp = state.days[dayKey()]?.xp || 0;
  const plan = buildPlan(state, bank.questions);
  const nextTask = plan.tasks.find((t) => t.done < t.count);

  return (
    <div>
      <header className="top-stats">
        <div className="stat-chip streak" title="Day streak">🔥 {streak}</div>
        <div className="stat-chip xp" title="Total XP">⚡ {state.xp}</div>
        <div className="stat-chip level" title="Level">⭐ Lv {level}</div>
      </header>

      <section className="card goal-card">
        <GoalRing value={todayXp} goal={state.settings.dailyGoalXp} />
        <div className="grow">
          <strong>Daily goal</strong>
          <p className="muted">{todayXp} / {state.settings.dailyGoalXp} XP today{!doneToday && streak > 0 ? ' · do a lesson to keep your streak!' : ''}</p>
          <div className="track thin"><div className="fill level" style={{ width: `${progress * 100}%` }} /></div>
          <p className="tiny muted">{toNext} XP to level {level + 1}</p>
        </div>
      </section>

      {nextTask ? (
        <Link
          to={`/lesson/${nextTask.section}${nextTask.topic ? `?topic=${encodeURIComponent(nextTask.topic)}` : ''}`}
          className="card next-up"
          style={{ borderColor: SECTION_COLORS[nextTask.section] }}
        >
          <span className="tiny muted">Next in today’s plan ({plan.doneLessons}/{plan.totalLessons})</span>
          <strong>{nextTask.section === 'review' ? 'Review session' : `${nextTask.section[0].toUpperCase()}${nextTask.section.slice(1)} lesson`}</strong>
          {nextTask.note && <span className="muted">{nextTask.note}</span>}
          <span className="btn btn-primary btn-block">Start</span>
        </Link>
      ) : (
        <div className="card next-up done">
          <strong>Today’s plan is done 🎉</strong>
          <span className="muted">Extra practice below still earns XP.</span>
        </div>
      )}

      <h3 className="section-title">Sections</h3>
      <div className="section-list">
        {bank.sections.map((s) => {
          const st = sectionStats(state, bank.questions, s.id);
          return (
            <Link key={s.id} to={s.id === 'coding' ? '/coding' : `/lesson/${s.id}`} className="section-card" style={{ '--accent': SECTION_COLORS[s.id] }}>
              <span className="section-emoji" aria-hidden>{s.emoji}</span>
              <div className="grow">
                <strong>{s.title}</strong>
                <p className="muted tiny">{s.description}</p>
                <div className="track thin"><div className="fill" style={{ width: `${(st.seen / st.total) * 100}%`, background: 'var(--accent)' }} /></div>
                <p className="tiny muted">
                  {st.seen}/{st.total} seen{st.accuracy != null ? ` · ${st.accuracy}% avg` : ''}{st.due ? ` · ${st.due} due` : ''}
                </p>
              </div>
            </Link>
          );
        })}
        <Link to="/lesson/review" className="section-card" style={{ '--accent': SECTION_COLORS.review }}>
          <span className="section-emoji" aria-hidden>↻</span>
          <div className="grow">
            <strong>Review mistakes</strong>
            <p className="muted tiny">{plan.due ? `${plan.due} question${plan.due === 1 ? '' : 's'} due now` : 'Nothing due. Come back later.'}</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
