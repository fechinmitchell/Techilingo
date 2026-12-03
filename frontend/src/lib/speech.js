// Speech to text with the browser's built-in Web Speech API (free, no server).
// Works in Chrome/Edge (desktop and Android) and Safari on iOS 14.5+.
import { useCallback, useEffect, useRef, useState } from 'react';

const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

export function useSpeech({ onText } = {}) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState(null);
  const recRef = useRef(null);
  const startedAt = useRef(null);
  const timerRef = useRef(null);
  const wantListening = useRef(false);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const stopTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const stop = useCallback(() => {
    wantListening.current = false;
    recRef.current?.stop();
    setListening(false);
    setInterim('');
    stopTimer();
  }, []);

  const start = useCallback(() => {
    if (!Recognition) return;
    setError(null);
    const rec = new Recognition();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interimText += r[0].transcript;
      }
      if (finalText) onTextRef.current?.(finalText.trim());
      setInterim(interimText);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      setError(e.error === 'not-allowed' ? 'Microphone permission was denied.' : `Speech error: ${e.error}`);
      wantListening.current = false;
    };
    // Browsers stop after a pause; restart until the user presses stop.
    rec.onend = () => {
      if (wantListening.current) {
        try {
          rec.start();
        } catch {
          /* already started */
        }
      } else {
        setListening(false);
        stopTimer();
      }
    };
    recRef.current = rec;
    wantListening.current = true;
    startedAt.current = Date.now() - seconds * 1000;
    stopTimer();
    timerRef.current = setInterval(() => setSeconds(Math.round((Date.now() - startedAt.current) / 1000)), 500);
    rec.start();
    setListening(true);
  }, [seconds]);

  const reset = useCallback(() => {
    stop();
    setSeconds(0);
  }, [stop]);

  useEffect(() => () => {
    wantListening.current = false;
    recRef.current?.abort?.();
    stopTimer();
  }, []);

  return { supported: !!Recognition, listening, interim, seconds, error, start, stop, reset };
}
