// The free Render plan sleeps after ~15 minutes idle and takes up to a minute
// to wake. This screen pings /api/health until it answers.
import { useEffect, useRef, useState } from 'react';
import { api } from '../api';

export default function ServerWake({ onReady }) {
  const [seconds, setSeconds] = useState(0);
  const [slow, setSlow] = useState(false);
  const skipped = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();
    const tick = setInterval(() => setSeconds(Math.round((Date.now() - started) / 1000)), 1000);
    const slowTimer = setTimeout(() => setSlow(true), 2500);

    async function poll() {
      while (!cancelled && !skipped.current) {
        try {
          await api.health();
          if (!cancelled && !skipped.current) onReady();
          return;
        } catch {
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    }
    poll();
    return () => {
      cancelled = true;
      clearInterval(tick);
      clearTimeout(slowTimer);
    };
  }, [onReady]);

  return (
    <div className="center-screen wake">
      <div className="logo-badge">&lt;/&gt;</div>
      <h1>Techilingo</h1>
      {slow ? (
        <>
          <div className="spinner" aria-label="Waking the server" />
          <p className="muted">
            Waking up the server… {seconds}s
            <br />
            The free server sleeps when idle, so the first visit can take up to a minute.
          </p>
          {seconds > 20 && (
            <button className="btn btn-ghost" onClick={() => { skipped.current = true; onReady(); }}>
              Continue offline (multiple choice only)
            </button>
          )}
        </>
      ) : (
        <div className="spinner" aria-label="Loading" />
      )}
    </div>
  );
}
