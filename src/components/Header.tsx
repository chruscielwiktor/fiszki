import { Moon, Plus, Sun } from 'lucide-react';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenDecks: () => void;
  onOpenAddCard: () => void;
  onOpenImport: () => void;
  onOpenNewDeck: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  onOpenDecks,
  onOpenAddCard,
  onOpenImport,
  onOpenNewDeck,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          LexiCard
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Nawigacja główna"
          className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <button
            type="button"
            onClick={onOpenDecks}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-slate-400"
          >
            Zestawy
          </button>
          <button
            type="button"
            onClick={onOpenAddCard}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-slate-400"
          >
            Dodaj fiszkę
          </button>
          <button
            type="button"
            onClick={onOpenImport}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-slate-400"
          >
            Importuj plik
          </button>
        </nav>

        {/* Zone 3: Theme switcher + Primary action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Przełącz na tryb jasny' : 'Przełącz na tryb ciemny'}
            title={theme === 'dark' ? 'Tryb jasny' : 'Tryb ciemny'}
            className="h-9 w-9 sm:h-10 sm:w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenNewDeck}
            className="h-9 sm:h-10 px-3.5 sm:px-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <Plus className="w-4 h-4" />
            <span>Nowy zestaw</span>
          </button>
        </div>
      </div>

      {/* Compact mobile sub-actions row kept sleek within 15% height cap */}
      <div className="sm:hidden border-t border-slate-100 dark:border-slate-900 px-4 h-10 flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
        <button
          type="button"
          onClick={onOpenDecks}
          className="py-1.5 px-2 whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          Zestawy
        </button>
        <button
          type="button"
          onClick={onOpenAddCard}
          className="py-1.5 px-2 whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          Dodaj fiszkę
        </button>
        <button
          type="button"
          onClick={onOpenImport}
          className="py-1.5 px-2 whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          Importuj plik
        </button>
      </div>
    </header>
  );
}
