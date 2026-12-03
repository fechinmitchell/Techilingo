// Learning mode: approach, line-by-line comments, gap hints and clarifying
// questions up front. Test mode: interview conditions, only the example.
import { updateSettings, useStore } from '../lib/store';

export default function ModeToggle({ compact = false }) {
  const mode = useStore((s) => s.settings.codingMode || 'learn');
  return (
    <div className={`mode-toggle ${compact ? 'compact' : ''}`} role="radiogroup" aria-label="Coding mode">
      <button role="radio" aria-checked={mode === 'learn'} className={mode === 'learn' ? 'on' : ''} onClick={() => updateSettings({ codingMode: 'learn' })}>
        📖 Learning
      </button>
      <button role="radio" aria-checked={mode === 'test'} className={mode === 'test' ? 'on' : ''} onClick={() => updateSettings({ codingMode: 'test' })}>
        ⏱ Test
      </button>
    </div>
  );
}
