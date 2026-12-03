// Typed or spoken answer → feedback → optional interviewer follow-up → retry.
import { useState } from 'react';
import { api } from '../../api';
import { useSpeech } from '../../lib/speech';
import { addXp, getState, recordAnswer } from '../../lib/store';
import { XP, OPEN_PASS_SCORE } from '../../config/constants';
import FeedbackCard from '../FeedbackCard';
import ScoreBar from '../ScoreBar';

function AnswerBox({ value, setValue, placeholder, onSubmit, submitting, submitLabel = 'Get feedback', speech }) {
  const { supported, listening, interim, seconds, error, start, stop } = speech;
  return (
    <div className="answer-box">
      <textarea
        value={listening && interim ? `${value}${value ? ' ' : ''}${interim}` : value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        rows={7}
        readOnly={listening}
      />
      <div className="answer-actions">
        {supported ? (
          <button className={`btn mic ${listening ? 'recording' : ''}`} onClick={listening ? stop : start} type="button">
            {listening ? `■ Stop ${seconds}s` : seconds ? `🎙 Resume (${seconds}s)` : '🎙 Speak'}
          </button>
        ) : (
          <span className="tiny muted">Speech input needs Chrome, Edge or Safari.</span>
        )}
        <button className="btn btn-primary" disabled={!value.trim() || submitting || listening} onClick={onSubmit}>
          {submitting ? 'Reviewing…' : submitLabel}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      {seconds > 0 && !listening && (
        <p className="tiny muted">Spoken for {seconds}s{seconds < 60 ? ' (aim for 1–2 minutes on stories)' : seconds > 120 ? ' (try to keep it under 2 minutes)' : ''}.</p>
      )}
    </div>
  );
}

function useAnswer() {
  const [value, setValue] = useState('');
  const speech = useSpeech({ onText: (t) => setValue((v) => (v ? `${v} ${t}` : t)) });
  return { value, setValue, speech };
}

function SelfRate({ onRate }) {
  return (
    <div className="card">
      <p>The server could not review this right now. How did it go?</p>
      <div className="row">
        <button className="btn" onClick={() => onRate(35)}>Struggled</button>
        <button className="btn" onClick={() => onRate(65)}>OK</button>
        <button className="btn btn-primary" onClick={() => onRate(85)}>Nailed it</button>
      </div>
    </div>
  );
}

export default function OpenAnswer({ question, onAnswered }) {
  const main = useAnswer();
  const follow = useAnswer();
  const [feedback, setFeedback] = useState(null);
  const [followFeedback, setFollowFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [answeredOnce, setAnsweredOnce] = useState(false);
  const [previousScore, setPreviousScore] = useState(() => {
    const prev = getState().attempts[question.id];
    return prev && prev.length ? prev[prev.length - 1].score : null;
  });
  const [followSkipped, setFollowSkipped] = useState(false);

  const finish = (score, scores, answer) => {
    const result = { correct: score >= OPEN_PASS_SCORE, score, scores, answer };
    if (!answeredOnce) {
      setAnsweredOnce(true);
      onAnswered(result);
    } else {
      recordAnswer(question, result);
    }
  };

  const submit = async () => {
    main.speech.stop();
    setSubmitting(true);
    setError(null);
    try {
      const fb = await api.feedback({ questionId: question.id, answer: main.value, durationSec: main.speech.seconds || undefined });
      if (feedback) setPreviousScore(feedback.overall);
      setFeedback(fb);
      setFollowFeedback(null);
      setFollowSkipped(false);
      follow.setValue('');
      follow.speech.reset();
      finish(fb.overall, fb.scores, main.value);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submitFollowUp = async () => {
    follow.speech.stop();
    setSubmitting(true);
    try {
      const fb = await api.feedback({
        questionId: question.id,
        answer: follow.value,
        durationSec: follow.speech.seconds || undefined,
        followUp: feedback.followUp,
      });
      setFollowFeedback(fb);
      addXp(XP.followUp);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const rewrite = () => {
    if (feedback?.star) {
      const parts = Object.values(feedback.star).map((p) => `${p.label}: ${p.sentences.length ? p.sentences.join(' ') : `[${p.hint}]`}`);
      main.setValue(parts.join('\n\n'));
    }
    main.speech.reset();
    setFeedback((f) => ({ ...f, retrying: true }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showInput = !feedback || feedback.retrying;

  return (
    <div>
      {question.tip && !feedback && <p className="hint">💡 {question.tip}</p>}
      {showInput && (
        <AnswerBox
          value={main.value}
          setValue={main.setValue}
          placeholder={question.section === 'behavioural' ? 'Type your answer, or press Speak and answer out loud…' : 'Explain your answer as you would to an interviewer…'}
          onSubmit={submit}
          submitting={submitting}
          submitLabel={feedback ? 'Get new feedback' : 'Get feedback'}
          speech={main.speech}
        />
      )}
      {error && !feedback && (
        <>
          <p className="error">{error}</p>
          <SelfRate onRate={(score) => { finish(score, null, main.value); setFeedback({ selfRated: true }); }} />
        </>
      )}
      {error && feedback && <p className="error">{error}</p>}

      {feedback && !feedback.selfRated && (
        <>
          <FeedbackCard feedback={feedback} previousScore={previousScore} onRewrite={!feedback.retrying ? rewrite : null} />

          {feedback.followUp && !followSkipped && !feedback.retrying && (
            <div className="card follow-up">
              <div className="interviewer">
                <span className="avatar" aria-hidden>🧑‍💼</span>
                <p><strong>Interviewer:</strong> {feedback.followUp}</p>
              </div>
              {!followFeedback ? (
                <>
                  <AnswerBox
                    value={follow.value}
                    setValue={follow.setValue}
                    placeholder="Answer the follow-up…"
                    onSubmit={submitFollowUp}
                    submitting={submitting}
                    submitLabel={`Answer (+${XP.followUp} XP)`}
                    speech={follow.speech}
                  />
                  <button className="btn btn-link" onClick={() => setFollowSkipped(true)}>Skip follow-up</button>
                </>
              ) : (
                <div>
                  <ScoreBar label="Follow-up answer" value={followFeedback.overall} />
                  <ul className="list bad">{followFeedback.improvements.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
