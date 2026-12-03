import { useState } from 'react';
import { useBank } from '../lib/bank';
import { topicStats, useStore } from '../lib/store';
import { addDays, dayKey, formatDay } from '../lib/dates';
import { SECTION_COLORS } from '../config/constants';

function XpChart({ days }) {
  const keys = Array.from({ length: 14 }, (_, i) => dayKey(addDays(new Date(), i - 13)));
  const values = keys.map((k) => days[k]?.xp || 0);
  const max = Math.max(20, ...values);
  return (
    <div className="bar-chart" role="img" aria-label="XP over the last 14 days">
      {keys.map((k, i) => (
        <div key={k} className="bar-col" title={`${formatDay(k)}: ${values[i]} XP`}>
          <div className="bar" style={{ height: `${(values[i] / max) * 100}%` }} />
          <span className="tiny muted">{i % 2 === 1 ? formatDay(k, { day: 'numeric' }) : ''}</span>
        </div>
      ))}
    </div>
  );
}

export default function Progress() {
  const { bank } = useBank();
  const state = useStore();
  const [open, setOpen] = useState(null);
  const topics = topicStats(state, bank.questions).filter((t) => t.accuracy != null).sort((a, b) => a.accuracy - b.accuracy);
  const totalAnswered = Object.values(state.days).reduce((a, d) => a + (d.answered || 0), 0);
  const history = bank.questions
    .filter((q) => state.attempts[q.id]?.length)
    .sort((a, b) => state.attempts[b.id].at(-1).at - state.attempts[a.id].at(-1).at);

  return (
    <div>
      <h2>Progress</h2>
      <div className="done-stats">
        <div className="stat-tile xp"><span>Total XP</span><strong>{state.xp}</strong></div>
        <div className="stat-tile acc"><span>Answered</span><strong>{totalAnswered}</strong></div>
        <div className="stat-tile streak"><span>Questions seen</span><strong>{history.length}/{bank.questions.length}</strong></div>
      </div>

      <h3 className="section-title">XP, last 14 days</h3>
      <div className="card"><XpChart days={state.days} /></div>

      <h3 className="section-title">Weakest topics</h3>
      {topics.length ? (
        <div className="card">
          {topics.slice(0, 8).map((t) => (
            <div key={`${t.section}:${t.topic}`} className="topic-row">
              <span className="dot" style={{ background: SECTION_COLORS[t.section] }} />
              <span className="grow">{t.topic.replace(/-/g, ' ')}</span>
              <div className="track thin topic-track"><div className={`fill ${t.accuracy >= 75 ? 'good' : t.accuracy >= 55 ? 'ok' : 'bad'}`} style={{ width: `${t.accuracy}%` }} /></div>
              <strong className="topic-pct">{t.accuracy}%</strong>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">Answer a few questions to see your weak spots.</p>
      )}

      <h3 className="section-title">Answer history</h3>
      <div className="history">
        {history.slice(0, 40).map((q) => {
          const attempts = state.attempts[q.id];
          const last = attempts.at(-1);
          const first = attempts[0];
          return (
            <div key={q.id} className="card history-item">
              <button className="history-head" onClick={() => setOpen(open === q.id ? null : q.id)}>
                <span className="dot" style={{ background: SECTION_COLORS[q.section] }} />
                <span className="grow history-prompt">{q.prompt.split('\n')[0].replace(/`/g, '')}</span>
                <strong className={last.score >= 75 ? 'good-text' : last.score >= 55 ? 'ok-text' : 'bad-text'}>{last.score}</strong>
              </button>
              {open === q.id && (
                <div className="history-body">
                  <p className="tiny muted">
                    {attempts.length} attempt{attempts.length === 1 ? '' : 's'}
                    {attempts.length > 1 ? ` · first ${first.score} → latest ${last.score}` : ''}
                  </p>
                  <div className="spark">
                    {attempts.map((a, i) => <span key={i} className="spark-bar" style={{ height: `${Math.max(6, a.score)}%` }} title={`${formatDay(dayKey(a.at))}: ${a.score}`} />)}
                  </div>
                  {attempts.filter((a) => a.answer).slice(-2).reverse().map((a, i) => (
                    <div key={i} className="past-answer">
                      <span className="tiny muted">{i === 0 ? 'Latest' : 'Previous'} answer · {formatDay(dayKey(a.at))} · score {a.score}</span>
                      <p>{a.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {!history.length && <p className="muted">No answers yet.</p>}
      </div>
    </div>
  );
}
