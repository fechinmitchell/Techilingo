import { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useBank } from '../lib/bank';
import { buildLesson } from '../lib/srs';
import { completeLesson, getState, recordAnswer, streakInfo, useStore } from '../lib/store';
import { LESSON_SIZE, XP } from '../config/constants';
import RichText from '../components/RichText';
import SingleChoice from '../components/questions/SingleChoice';
import MultiChoice from '../components/questions/MultiChoice';
import OrderLines from '../components/questions/OrderLines';
import FillBlank from '../components/questions/FillBlank';
import OpenAnswer from '../components/questions/OpenAnswer';
import CodeChips from '../components/questions/CodeChips';

const COMPONENTS = { chips: CodeChips, single: SingleChoice, multi: MultiChoice, order: OrderLines, blank: FillBlank, open: OpenAnswer };
const FORMAT_LABEL = {
  single: 'Choose one',
  multi: 'Choose all that apply',
  order: 'Reorder the code',
  blank: 'Fill in the blanks',
  open: 'Answer in your own words',
  chips: 'Tap to fill the gaps',
};
const DIFFICULTY = ['', 'Easy', 'Medium', 'Hard'];

function Lesson() {
  const { section } = useParams();
  const [params] = useSearchParams();
  const topic = params.get('topic');
  const difficulty = Number(params.get('difficulty')) || null;
  const set = params.get('set');
  const navigate = useNavigate();
  const { bank } = useBank();
  const state = useStore();

  const initial = useMemo(
    () =>
      buildLesson({
        questions: bank.questions,
        cards: getState().cards,
        section,
        topic,
        difficulty,
        set,
        size: (set && LESSON_SIZE[set]) || LESSON_SIZE[section] || 5,
      }),
    // Build once per lesson start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [section, topic]
  );
  const [queue, setQueue] = useState(initial);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0); // "Try again" re-mounts the question; only the first try is scored
  const [stats, setStats] = useState({ xp: 0, correct: 0, answered: 0 });
  const [finished, setFinished] = useState(false);
  const requeued = useRef(new Set());
  const seenBefore = useMemo(() => new Set(Object.keys(getState().cards)), []);

  if (!queue.length) {
    return (
      <div className="center-screen">
        <h2>{section === 'review' ? 'Nothing to review right now 🎉' : 'No questions here yet'}</h2>
        <p className="muted">Questions you get wrong come back here for review.</p>
        <Link className="btn btn-primary" to="/">Back to lessons</Link>
      </div>
    );
  }

  const question = queue[index];
  const Component = COMPONENTS[question.format];

  const onAnswered = (r) => {
    if (retry > 0) {
      setResult({ ...r, practice: true });
      return;
    }
    const xp = recordAnswer(question, r);
    setResult(r);
    setStats((s) => ({ xp: s.xp + xp, correct: s.correct + (r.correct ? 1 : 0), answered: s.answered + 1 }));
    // Duolingo-style: a wrong objective answer comes back once at the end.
    if (!r.correct && question.format !== 'open' && !requeued.current.has(question.id)) {
      requeued.current.add(question.id);
      setQueue((q) => [...q, question]);
    }
  };

  const next = () => {
    if (index + 1 >= queue.length) {
      completeLesson(section);
      setStats((s) => ({ ...s, xp: s.xp + XP.lessonBonus }));
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setResult(null);
    setRetry(0);
    window.scrollTo({ top: 0 });
  };

  if (finished) {
    const { streak } = streakInfo(state);
    const pct = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
    return (
      <div className="center-screen lesson-done">
        <div className="trophy" aria-hidden>🏆</div>
        <h2>Lesson complete!</h2>
        <div className="done-stats">
          <div className="stat-tile xp"><span>Total XP</span><strong>+{stats.xp}</strong></div>
          <div className="stat-tile acc"><span>Accuracy</span><strong>{pct}%</strong></div>
          <div className="stat-tile streak"><span>Streak</span><strong>🔥 {streak}</strong></div>
        </div>
        <div className="row">
          <button className="btn" onClick={() => navigate(section === 'coding' ? '/coding' : '/')}>{section === 'coding' ? 'Back' : 'Home'}</button>
          <button className="btn btn-primary" onClick={() => navigate(`/lesson/${section}${params.toString() ? `?${params}` : ''}`, { state: { again: Date.now() } })}>Another lesson</button>
        </div>
      </div>
    );
  }

  const progress = (index + (result ? 1 : 0)) / queue.length;

  return (
    <div className="lesson">
      <div className="lesson-top">
        <Link to={section === 'coding' ? '/coding' : '/'} className="close" aria-label="Quit lesson">✕</Link>
        <div className="track lesson-progress"><div className="fill good" style={{ width: `${progress * 100}%` }} /></div>
        <span className="tiny muted">{index + 1}/{queue.length}</span>
      </div>

      <div className="question-meta">
        <span className={`pill ${question.section}`}>{question.topic.replace(/-/g, ' ')}</span>
        <span className="pill plain">{DIFFICULTY[question.difficulty]}</span>
        <span className="tiny muted">{FORMAT_LABEL[question.format]}</span>
        {requeued.current.has(question.id) && index >= initial.length ? (
          <span className="tiny review-tag">↻ try again</span>
        ) : (
          seenBefore.has(question.id) && <span className="tiny review-tag">↻ review</span>
        )}
      </div>
      <RichText text={question.prompt} className="prompt" />

      <Component key={`${question.id}-${index}-${retry}`} question={question} onAnswered={onAnswered} />

      {result && (
        <div className={`result-panel ${question.format === 'open' ? 'neutral' : result.correct ? 'good' : 'bad'}`}>
          {question.format !== 'open' && (
            <>
              <strong>{result.correct ? 'Nice one! ✅' : 'Not quite ❌'}</strong>
              {question.explanation && <RichText text={question.explanation} />}
              {!result.correct && !result.practice && <p className="tiny">This one will come back at the end of the lesson and in your reviews.</p>}
              {result.practice && <p className="tiny">Practice try: your first answer is the one that counts.</p>}
            </>
          )}
          {question.format !== 'open' && (
            <button className="btn btn-block retry" onClick={() => { setResult(null); setRetry((n) => n + 1); window.scrollTo({ top: 0 }); }}>
              ↻ Try again
            </button>
          )}
          <button className="btn btn-primary btn-block" onClick={next}>
            {index + 1 >= queue.length ? 'Finish lesson' : 'Continue'}
          </button>
        </div>
      )}
    </div>
  );
}

// Re-mount on every navigation so "Another lesson" builds a fresh queue.
export default function LessonRoute() {
  const location = useLocation();
  return <Lesson key={location.key} />;
}
