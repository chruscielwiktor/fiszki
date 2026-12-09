import { ChevronDown } from 'lucide-react';
import type { Deck } from '../types/flashcard';

interface ProgressBarProps {
  decks: Deck[];
  activeDeck: Deck;
  mastered: number;
  total: number;
  percentage: number;
  remainingInQueue: number;
  onSelectDeck: (deckId: string) => void;
}

export function ProgressBar({
  decks,
  activeDeck,
  mastered,
  total,
  percentage,
  remainingInQueue,
  onSelectDeck,
}: ProgressBarProps) {
  return (
    <section aria-label="Postęp w talii" className="w-full max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <label htmlFor="active-deck-select" className="sr-only">
            Wybierz zestaw fiszek
          </label>
          <div className="relative inline-flex items-center">
            <select
              id="active-deck-select"
              value={activeDeck.id}
              onChange={(e) => onSelectDeck(e.target.value)}
              className="appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 pl-3 pr-8 py-1.5 font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg transition-colors max-w-[230px] sm:max-w-xs truncate"
            >
              {decks.map((deck) => (
                <option
                  key={deck.id}
                  value={deck.id}
                  className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm"
                >
                  {deck.name} ({deck.cards.length})
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none absolute right-2.5"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 tabular-nums">
          <span className="font-semibold text-slate-900 dark:text-white">
            {mastered} / {total} opanowanych
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span>Do powtórki: {remainingInQueue}</span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuenow={mastered}
        aria-valuemin={0}
        aria-valuemax={Math.max(1, total)}
        aria-label={`Opanowano ${mastered} z ${total} słówek`}
        className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            percentage === 100 ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-blue-600 dark:bg-blue-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </section>
  );
}
