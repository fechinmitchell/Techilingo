export default function ScoreBar({ label, value }) {
  const tone = value >= 75 ? 'good' : value >= 55 ? 'ok' : 'bad';
  return (
    <div className="score-bar">
      <div className="score-bar-head">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="track">
        <div className={`fill ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
