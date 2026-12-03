import { useRef, useState } from 'react';
import { exportProgress, importProgress, resetProgress, updateSettings, useStore } from '../lib/store';
import { dayKey } from '../lib/dates';

export default function Settings({ onLogout }) {
  const state = useStore();
  const fileRef = useRef(null);
  const [message, setMessage] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `techilingo-progress-${dayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      importProgress(await file.text());
      setMessage('Progress imported.');
    } catch (err) {
      setMessage(err.message);
    }
    e.target.value = '';
  };

  return (
    <div>
      <h2>Settings</h2>
      <section className="card form">
        <label>
          Daily XP goal
          <select value={state.settings.dailyGoalXp} onChange={(e) => updateSettings({ dailyGoalXp: Number(e.target.value) })}>
            <option value={20}>20 XP · casual</option>
            <option value={50}>50 XP · regular</option>
            <option value={100}>100 XP · serious</option>
            <option value={150}>150 XP · intense</option>
          </select>
        </label>
      </section>

      <h3 className="section-title">Your data</h3>
      <section className="card">
        <p className="tiny muted">
          For now your progress is saved in this browser only. Export it to back it up or move it to another device. It
          will sync automatically once the database is added.
        </p>
        <div className="row wrap">
          <button className="btn" onClick={download}>Export progress</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>Import progress</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={upload} />
        </div>
        {message && <p className="tiny">{message}</p>}
        {!confirmReset ? (
          <button className="btn btn-link danger" onClick={() => setConfirmReset(true)}>Reset all progress…</button>
        ) : (
          <div className="row">
            <span className="tiny">This deletes all XP, streaks and history on this device.</span>
            <button className="btn danger" onClick={() => { resetProgress(); setConfirmReset(false); setMessage('Progress reset.'); }}>Yes, reset</button>
            <button className="btn" onClick={() => setConfirmReset(false)}>Cancel</button>
          </div>
        )}
      </section>

      <h3 className="section-title">Install on your phone</h3>
      <section className="card">
        <p className="tiny">
          <strong>iPhone (Safari):</strong> Share → Add to Home Screen.<br />
          <strong>Android (Chrome):</strong> ⋮ menu → Install app.
        </p>
      </section>

      <button className="btn btn-block" onClick={onLogout}>Log out</button>
    </div>
  );
}
