import { Award, FolderOpen, RotateCcw } from 'lucide-react';
import type { Deck } from '../types/flashcard';

interface SessionCompleteProps {
  deck: Deck;
  onRestartDeck: () => void;
  onOpenDecks: () => void;
}

export function SessionComplete({
  deck,
  onRestartDeck,
  onOpenDecks,
}: SessionCompleteProps) {
  return (
    <section
      aria-label="Ukończono zestaw"
      className="w-full max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-8 sm:p-12 text-center flex flex-col items-center"
    >
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-5">
        <Award className="w-7 h-7" />
      </div>

      <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
        Świetna robota! Zestaw opanowany
      </h2>

      <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-md leading-relaxed">
        Wszystkie fiszki z talii <strong className="font-semibold text-slate-900 dark:text-white">{deck.name}</strong> ({deck.cards.length}) zostały oznaczone jako opanowane.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRestartDeck}
          className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Powtórz całą talię</span>
        </button>

        <button
          type="button"
          onClick={onOpenDecks}
          className="h-11 px-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <FolderOpen className="w-4 h-4" />
          <span>Wybierz inny zestaw</span>
        </button>
      </div>
    </section>
  );
}
