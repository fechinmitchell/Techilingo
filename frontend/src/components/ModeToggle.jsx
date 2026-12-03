// Learning mode: approach, line-by-line comments, gap hints and clarifying
// questions up front. Test mode: interview conditions, only the example.
import { updateSettings, useStore } from '../lib/store';

const LEVELS = [
  { id: 'easy', label: 'Easy', title: 'Fewer gaps' },
  { id: 'medium', label: 'Medium', title: 'All the usual gaps' },
  { id: 'hard', label: 'Hard', title: 'Whole key lines blanked out too' },
];

// How many blanks Test mode leaves (separate from the problem's difficulty).
export function LevelToggle({ compact = false }) {
  const level = useStore((s) => s.settings.testLevel || 'medium');
  return (
    <div className={`mode-toggle levels ${compact ? 'compact' : ''}`} role="radiogroup" aria-label="Test difficulty">
      <span className="levels-label">Blanks</span>
      {LEVELS.map((l) => (
        <button key={l.id} role="radio" aria-checked={level === l.id} title={l.title} className={level === l.id ? 'on' : ''} onClick={() => updateSettings({ testLevel: l.id })}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

export default function ModeToggle({ compact = false }) {
  const mode = useStore((s) => s.settings.codingMode || 'learn');
  return (
    <>
    <div className={`mode-toggle ${compact ? 'compact' : ''}`} role="radiogroup" aria-label="Coding mode">
      <button role="radio" aria-checked={mode === 'learn'} className={mode === 'learn' ? 'on' : ''} onClick={() => updateSettings({ codingMode: 'learn' })}>
        📖 Learning
      </button>
      <button role="radio" aria-checked={mode === 'test'} className={mode === 'test' ? 'on' : ''} onClick={() => updateSettings({ codingMode: 'test' })}>
        ⏱ Test
      </button>
    </div>
    {mode === 'test' && <LevelToggle compact={compact} />}
    </>
  );
}
