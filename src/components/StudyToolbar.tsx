import { RotateCcw, Shuffle } from 'lucide-react';
import type { AccentType, StartSideMode } from '../types/flashcard';

interface StudyToolbarProps {
  startSideMode: StartSideMode;
  onChangeStartSide: (mode: StartSideMode) => void;
  accent: AccentType;
  onChangeAccent: (accent: AccentType) => void;
  onShuffle: () => void;
  onResetProgress: () => void;
  hasCards: boolean;
  hasMasteredCards: boolean;
}

const START_SIDE_OPTIONS: { value: StartSideMode; label: string }[] = [
  { value: 'english', label: 'Zawsze angielski' },
  { value: 'polish', label: 'Zawsze polski' },
  { value: 'random', label: 'Losowo' },
];

export function StudyToolbar({
  startSideMode,
  onChangeStartSide,
  accent,
  onChangeAccent,
  onShuffle,
  onResetProgress,
  hasCards,
  hasMasteredCards,
}: StudyToolbarProps) {
  return (
    <section
      aria-label="Opcje nauki"
      className="w-full max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3"
    >
      {/* Start Side Segmented Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Awers:
        </span>
        <div
          role="group"
          aria-label="Wybór strony startowej fiszki"
          className="inline-flex items-center p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90"
        >
          {START_SIDE_OPTIONS.map((option) => {
            const active = startSideMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeStartSide(option.value)}
                className={`px-2 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent + Shuffle + Reset Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <div
          role="group"
          aria-label="Akcent wymowy angielskiej"
          className="inline-flex items-center p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90"
        >
          {(['en-US', 'en-GB'] as AccentType[]).map((item) => {
            const active = accent === item;
            const label = item === 'en-US' ? 'US' : 'UK';
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                aria-label={`Akcent ${label}`}
                onClick={() => onChangeAccent(item)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onShuffle}
          disabled={!hasCards}
          className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Tasuj</span>
        </button>

        {hasMasteredCards && (
          <button
            type="button"
            onClick={onResetProgress}
            title="Wyzeruj postęp w tej talii"
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Resetuj</span>
          </button>
        )}
      </div>
    </section>
  );
}
