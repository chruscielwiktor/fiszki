import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import type { GradeOption } from '../types/flashcard';

interface GradingControlsProps {
  isFlipped: boolean;
  currentIndex: number;
  queueLength: number;
  onFlip: () => void;
  onPrev: () => void;
  onNext: () => void;
  onGrade: (grade: GradeOption) => void;
}

export function GradingControls({
  isFlipped,
  currentIndex,
  queueLength,
  onFlip,
  onPrev,
  onNext,
  onGrade,
}: GradingControlsProps) {
  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4">
      {/* Grading Buttons appear cleanly after flipping */}
      {isFlipped ? (
        <div
          role="group"
          aria-label="Ocena znajomości słówka"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3"
        >
          <button
            type="button"
            onClick={() => onGrade('dont_know')}
            className="min-h-[52px] px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 text-red-700 dark:text-red-300 flex items-center justify-between sm:justify-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <span className="flex items-center gap-2 font-semibold text-sm">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>Nie umiem</span>
            </span>
            <kbd className="font-mono-ipa text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 border border-red-200 dark:border-red-800/70">
              1
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => onGrade('hard')}
            className="min-h-[52px] px-4 py-2.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-between sm:justify-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <span className="flex items-center gap-2 font-semibold text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Trudne</span>
            </span>
            <kbd className="font-mono-ipa text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 border border-amber-200 dark:border-amber-800/70">
              2
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => onGrade('know')}
            className="min-h-[52px] px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-between sm:justify-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <span className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Umiem</span>
            </span>
            <kbd className="font-mono-ipa text-[11px] px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800/70">
              3
            </kbd>
          </button>
        </div>
      ) : (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onFlip}
            className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Odwróć fiszkę</span>
            <kbd className="ml-1 font-mono-ipa text-[11px] px-1.5 py-0.5 rounded bg-blue-700/80 text-blue-100">
              Spacja
            </kbd>
          </button>
        </div>
      )}

      {/* Navigation row */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={onPrev}
          disabled={queueLength <= 1}
          aria-label="Poprzednia fiszka"
          className="h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Poprzednia</span>
        </button>

        <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Fiszka {currentIndex + 1} z {queueLength}
        </span>

        <button
          type="button"
          onClick={onNext}
          disabled={queueLength <= 1}
          aria-label="Następna fiszka"
          className="h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>Następna</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
