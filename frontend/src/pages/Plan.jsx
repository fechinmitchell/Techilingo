import { Link } from 'react-router-dom';
import { useBank } from '../lib/bank';
import { buildPlan } from '../lib/plan';
import { updateSettings, useStore } from '../lib/store';
import { dayKey, formatDay } from '../lib/dates';
import { SECTION_COLORS } from '../config/constants';

const LABEL = { behavioural: 'Behavioural', technical: 'Technical', coding: 'Coding', review: 'Review' };

export default function Plan() {
  const { bank } = useBank();
  const state = useStore();
  const plan = buildPlan(state, bank.questions);
  const { interviewDate, minutesPerDay } = state.settings;

  return (
    <div>
      <h2>Study plan</h2>
      <section className="card form">
        <label>
          Interview date
          <input type="date" min={dayKey()} value={interviewDate || ''} onChange={(e) => updateSettings({ interviewDate: e.target.value || null })} />
        </label>
        <label>
          Minutes per day: <strong>{minutesPerDay}</strong>
          <input type="range" min="5" max="90" step="5" value={minutesPerDay} onChange={(e) => updateSettings({ minutesPerDay: Number(e.target.value) })} />
        </label>
      </section>

      <section className="card">
        {plan.daysLeft != null && plan.daysLeft >= 0 && (
          <p className="countdown"><strong>{plan.daysLeft === 0 ? 'Interview today. Good luck! 🍀' : `${plan.daysLeft} day${plan.daysLeft === 1 ? '' : 's'} to go`}</strong></p>
        )}
        <p><strong>{plan.phase.label}.</strong> <span className="muted">{plan.phase.detail}</span></p>
      </section>

      <h3 className="section-title">Today ({plan.doneLessons}/{plan.totalLessons} lessons)</h3>
      <div className="task-list">
        {plan.tasks.map((t) => (
          <Link
            key={t.section}
            to={`/lesson/${t.section}${t.topic ? `?topic=${encodeURIComponent(t.topic)}` : ''}`}
            className={`task ${t.done >= t.count ? 'done' : ''}`}
            style={{ '--accent': SECTION_COLORS[t.section] }}
          >
            <span className="task-check">{t.done >= t.count ? '✓' : `${t.done}/${t.count}`}</span>
            <div className="grow">
              <strong>{LABEL[t.section]} × {t.count}</strong>
              {t.note && <p className="tiny muted">{t.note}</p>}
            </div>
            <span aria-hidden>›</span>
          </Link>
        ))}
      </div>

      <h3 className="section-title">Next 7 days</h3>
      <div className="week">
        {plan.week.map((d) => (
          <div key={d.key} className={`day ${d.key === dayKey() ? 'today' : ''} ${d.isInterview ? 'interview' : ''}`}>
            <span className="tiny">{formatDay(d.key, { weekday: 'short' })}</span>
            <span className="tiny muted">{formatDay(d.key, { day: 'numeric', month: 'short' })}</span>
            {d.isInterview ? <span className="day-dot">🎯</span> : d.focus.map((f) => <span key={f} className="dot" style={{ background: SECTION_COLORS[f] }} title={LABEL[f]} />)}
          </div>
        ))}
      </div>
      <p className="tiny muted">The plan updates every day from your scores: sections and topics you find harder get more lessons.</p>
    </div>
  );
}
