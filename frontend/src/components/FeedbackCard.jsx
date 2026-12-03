import ScoreBar from './ScoreBar';

function lengthLabel(d) {
  const t = `${d.estimated ? '~' : ''}${d.seconds}s`;
  if (d.lengthFlag === 'too_short') return `${t} (too short)`;
  if (d.lengthFlag === 'too_long') return `${t} (too long)`;
  return `${t} (good)`;
}

export default function FeedbackCard({ feedback, previousScore, onRewrite }) {
  const d = feedback.delivery;
  const delta = previousScore != null ? feedback.overall - previousScore : null;
  const tone = feedback.overall >= 75 ? 'good' : feedback.overall >= 55 ? 'ok' : 'bad';

  return (
    <div className="feedback card">
      <div className="feedback-head">
        <div className={`big-score ${tone}`}>{feedback.overall}</div>
        <div>
          <strong>{feedback.verdict}</strong>
          {delta != null && (
            <div className={`delta ${delta >= 0 ? 'up' : 'down'}`}>
              Last time {previousScore} → now {feedback.overall} ({delta >= 0 ? '+' : ''}{delta})
            </div>
          )}
        </div>
      </div>

      <div className="score-grid">
        <ScoreBar label="Content" value={feedback.scores.content} />
        <ScoreBar label="Structure" value={feedback.scores.structure} />
        <ScoreBar label="Clarity" value={feedback.scores.clarity} />
        <ScoreBar label="Confidence" value={feedback.scores.confidence} />
      </div>

      <div className="chips">
        <span className="chip">⏱ {lengthLabel(d)}</span>
        <span className="chip">📝 {d.words} words</span>
        {d.wpm && <span className="chip">🎙 {d.wpm} wpm</span>}
        <span className={`chip ${d.fillerTotal >= 3 ? 'warn' : ''}`}>🙊 {d.fillerTotal} filler{d.fillerTotal === 1 ? '' : 's'}</span>
      </div>
      {d.fillerTotal > 0 && (
        <p className="hint">
          Fillers: {Object.entries(d.fillerCounts).map(([w, c]) => `"${w}" ×${c}`).join(', ')}
        </p>
      )}

      {feedback.strengths.length > 0 && (
        <>
          <h4>What worked</h4>
          <ul className="list good">{feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}
      {feedback.improvements.length > 0 && (
        <>
          <h4>To improve</h4>
          <ul className="list bad">{feedback.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}

      {feedback.star && (
        <details className="reveal">
          <summary>Your answer split into STAR</summary>
          {Object.entries(feedback.star).map(([key, part]) => (
            <div key={key} className={`star-part ${part.sentences.length ? '' : 'missing'}`}>
              <strong>{part.label}</strong>
              {part.sentences.length ? <p>{part.sentences.join(' ')}</p> : <p className="muted">Missing. {part.hint}</p>}
            </div>
          ))}
          {onRewrite && (
            <button className="btn btn-ghost btn-block" onClick={onRewrite}>Rewrite it in STAR order</button>
          )}
        </details>
      )}

      {feedback.keyPoints && feedback.keyPoints.missed.length > 0 && onRewrite && (
        <button className="btn btn-ghost btn-block" onClick={onRewrite}>Try a better version</button>
      )}

      {feedback.modelAnswer && (
        <details className="reveal">
          <summary>{feedback.star ? 'How a strong answer is shaped' : 'Model answer'}</summary>
          <p>{feedback.modelAnswer}</p>
        </details>
      )}
      {feedback.engine === 'rules' && (
        <p className="tiny muted">Scored with built-in rules. AI feedback arrives once a Claude key is added.</p>
      )}
    </div>
  );
}
