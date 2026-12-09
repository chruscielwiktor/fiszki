import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Plus, Upload } from 'lucide-react';
import { DeckManagerModal, type DeckModalTab } from './components/DeckManagerModal';
import { FileImportModal } from './components/FileImportModal';
import { FlashcardView } from './components/FlashcardView';
import { GradingControls } from './components/GradingControls';
import { Header } from './components/Header';
import { ProgressBar } from './components/ProgressBar';
import { SessionComplete } from './components/SessionComplete';
import { StudyToolbar } from './components/StudyToolbar';
import type {
  AccentType,
  Deck,
  Flashcard,
  GradeOption,
  ParsedCardInput,
  StartSideMode,
  StudySession,
} from './types/flashcard';
import {
  loadAccent,
  loadActiveDeckId,
  loadDecks,
  loadStartSideMode,
  loadTheme,
  saveAccent,
  saveActiveDeckId,
  saveDecks,
  saveStartSideMode,
  saveTheme,
} from './utils/storage';
import {
  applyCardGrade,
  buildFrontSideMap,
  calculateDeckProgress,
  createStudySession,
  shuffleSessionQueue,
} from './utils/studyLogic';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [decks, setDecks] = useState<Deck[]>(() => loadDecks());
  const [activeDeckId, setActiveDeckId] = useState<string>(() =>
    loadActiveDeckId(loadDecks())
  );
  const [startSideMode, setStartSideMode] = useState<StartSideMode>(() =>
    loadStartSideMode()
  );
  const [accent, setAccent] = useState<AccentType>(() => loadAccent());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeDeckId) ?? decks[0],
    [decks, activeDeckId]
  );

  const [session, setSession] = useState<StudySession>(() => {
    const initialDecks = loadDecks();
    const initialDeckId = loadActiveDeckId(initialDecks);
    const initialDeck = initialDecks.find((d) => d.id === initialDeckId) ?? initialDecks[0];
    const initialMode = loadStartSideMode();
    return createStudySession(initialDeck?.cards ?? [], initialMode);
  });

  // Modals state
  const [deckModalOpen, setDeckModalOpen] = useState(false);
  const [deckModalTab, setDeckModalTab] = useState<DeckModalTab>('decks');
  const [deckModalFocusNew, setDeckModalFocusNew] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Sync theme on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  // Persist decks & preferences
  useEffect(() => {
    saveDecks(decks);
  }, [decks]);

  useEffect(() => {
    if (activeDeckId) {
      saveActiveDeckId(activeDeckId);
    }
  }, [activeDeckId]);

  useEffect(() => {
    saveStartSideMode(startSideMode);
  }, [startSideMode]);

  useEffect(() => {
    saveAccent(accent);
  }, [accent]);

  const selectDeck = useCallback(
    (deckId: string, nextDecks?: Deck[]) => {
      const sourceDecks = nextDecks ?? decks;
      const target = sourceDecks.find((d) => d.id === deckId);
      if (!target) return;
      setActiveDeckId(deckId);
      setSession(createStudySession(target.cards, startSideMode));
    },
    [decks, startSideMode]
  );

  const handleChangeStartSide = (mode: StartSideMode) => {
    setStartSideMode(mode);
    setSession((prev) => ({
      ...prev,
      frontSides: buildFrontSideMap(activeDeck.cards.map((c) => c.id), mode),
      isFlipped: false,
    }));
  };

  const handleShuffle = () => {
    setSession((prev) => shuffleSessionQueue(prev, startSideMode));
  };

  const handleResetDeckProgress = () => {
    const resetCards: Flashcard[] = activeDeck.cards.map((card) => ({
      ...card,
      status: 'new',
    }));
    const updatedDecks = decks.map((d) =>
      d.id === activeDeck.id ? { ...d, cards: resetCards } : d
    );
    setDecks(updatedDecks);
    setSession(createStudySession(resetCards, startSideMode));
  };

  const handleFlip = useCallback(() => {
    setSession((prev) => {
      if (prev.queue.length === 0) return prev;
      return { ...prev, isFlipped: !prev.isFlipped };
    });
  }, []);

  const handlePrev = useCallback(() => {
    setSession((prev) => {
      if (prev.queue.length <= 1) return prev;
      const nextIndex = (prev.currentIndex - 1 + prev.queue.length) % prev.queue.length;
      return { ...prev, currentIndex: nextIndex, isFlipped: false };
    });
  }, []);

  const handleNext = useCallback(() => {
    setSession((prev) => {
      if (prev.queue.length <= 1) return prev;
      const nextIndex = (prev.currentIndex + 1) % prev.queue.length;
      return { ...prev, currentIndex: nextIndex, isFlipped: false };
    });
  }, []);

  const handleGrade = useCallback(
    (grade: GradeOption) => {
      const result = applyCardGrade(activeDeck.cards, session, grade, startSideMode);
      setDecks((prev) =>
        prev.map((d) => (d.id === activeDeck.id ? { ...d, cards: result.cards } : d))
      );
      setSession(result.session);
    },
    [activeDeck, session, startSideMode]
  );

  // Global keyboard shortcuts (Space, ArrowLeft, ArrowRight, 1, 2, 3)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (deckModalOpen || importModalOpen) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        // Avoid double-triggering if user focused a specific button via Tab
        if (tag === 'button') return;
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (session.isFlipped && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault();
        if (e.key === '1') handleGrade('dont_know');
        else if (e.key === '2') handleGrade('hard');
        else if (e.key === '3') handleGrade('know');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deckModalOpen, importModalOpen, session.isFlipped, handleFlip, handlePrev, handleNext, handleGrade]);

  const toFlashcards = (items: ParsedCardInput[]): Flashcard[] =>
    items.map((item) => ({
      id: generateId('card'),
      english: item.english,
      polish: item.polish,
      ipa: item.ipa,
      partOfSpeech: item.partOfSpeech,
      example: item.example,
      examplePl: item.examplePl,
      status: 'new',
    }));

  const handleCreateDeck = (name: string, description?: string): string => {
    const id = generateId('deck');
    const newDeck: Deck = {
      id,
      name,
      description,
      createdAt: Date.now(),
      cards: [],
    };
    const nextDecks = [newDeck, ...decks];
    setDecks(nextDecks);
    selectDeck(id, nextDecks);
    return id;
  };

  const handleDeleteDeck = (deckId: string) => {
    if (decks.length <= 1) return;
    const remaining = decks.filter((d) => d.id !== deckId);
    setDecks(remaining);
    if (deckId === activeDeck.id && remaining[0]) {
      selectDeck(remaining[0].id, remaining);
    }
  };

  const handleAddCardsToDeck = (deckId: string, items: ParsedCardInput[]) => {
    const newCards = toFlashcards(items);
    const updatedDecks = decks.map((d) =>
      d.id === deckId ? { ...d, cards: [...d.cards, ...newCards] } : d
    );
    setDecks(updatedDecks);

    if (deckId === activeDeck.id) {
      setSession((prev) => ({
        ...prev,
        queue: [...prev.queue, ...newCards.map((c) => c.id)],
        frontSides: {
          ...prev.frontSides,
          ...buildFrontSideMap(
            newCards.map((c) => c.id),
            startSideMode
          ),
        },
      }));
    }
  };

  const handleDeleteCard = (deckId: string, cardId: string) => {
    const updatedDecks = decks.map((d) =>
      d.id === deckId ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) } : d
    );
    setDecks(updatedDecks);

    if (deckId === activeDeck.id) {
      setSession((prev) => {
        const nextQueue = prev.queue.filter((id) => id !== cardId);
        const nextIndex =
          nextQueue.length === 0 ? 0 : Math.min(prev.currentIndex, nextQueue.length - 1);
        return {
          ...prev,
          queue: nextQueue,
          currentIndex: nextIndex,
          isFlipped: false,
        };
      });
    }
  };

  const handleImportNewDeck = (name: string, items: ParsedCardInput[]) => {
    const id = generateId('deck');
    const newDeck: Deck = {
      id,
      name,
      createdAt: Date.now(),
      cards: toFlashcards(items),
    };
    const nextDecks = [newDeck, ...decks];
    setDecks(nextDecks);
    selectDeck(id, nextDecks);
  };

  const handleImportToExisting = (deckId: string, items: ParsedCardInput[]) => {
    const newCards = toFlashcards(items);
    const updatedDecks = decks.map((d) =>
      d.id === deckId ? { ...d, cards: [...d.cards, ...newCards] } : d
    );
    setDecks(updatedDecks);
    selectDeck(deckId, updatedDecks);
  };

  const progress = calculateDeckProgress(activeDeck);
  const currentCardId = session.queue[session.currentIndex];
  const currentCard = activeDeck.cards.find((c) => c.id === currentCardId);
  const currentFrontSide = currentCard
    ? session.frontSides[currentCard.id] ?? 'english'
    : 'english';

  const openDeckModal = (tab: DeckModalTab, focusNew = false) => {
    setDeckModalTab(tab);
    setDeckModalFocusNew(focusNew);
    setDeckModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenDecks={() => openDeckModal('decks', false)}
        onOpenAddCard={() => openDeckModal('add', false)}
        onOpenImport={() => setImportModalOpen(true)}
        onOpenNewDeck={() => openDeckModal('decks', true)}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col gap-6 sm:gap-7">
        {/* Top Progress Bar & Deck Switcher */}
        <ProgressBar
          decks={decks}
          activeDeck={activeDeck}
          mastered={progress.mastered}
          total={progress.total}
          percentage={progress.percentage}
          remainingInQueue={session.queue.length}
          onSelectDeck={(id) => selectDeck(id)}
        />

        {/* Study Options Toolbar */}
        <StudyToolbar
          startSideMode={startSideMode}
          onChangeStartSide={handleChangeStartSide}
          accent={accent}
          onChangeAccent={setAccent}
          onShuffle={handleShuffle}
          onResetProgress={handleResetDeckProgress}
          hasCards={session.queue.length > 1}
          hasMasteredCards={progress.mastered > 0}
        />

        {/* Main Flashcard Stage / Empty / Complete */}
        {activeDeck.cards.length === 0 ? (
          <section
            aria-label="Pusty zestaw"
            className="w-full max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-8 sm:p-12 text-center flex flex-col items-center"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Ten zestaw jest jeszcze pusty
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-md">
              Dodaj pierwsze słówka ręcznie, wklej listę lub zaimportuj gotowy plik CSV, TXT albo JSON.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openDeckModal('add', false)}
                className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Dodaj fiszkę</span>
              </button>
              <button
                type="button"
                onClick={() => setImportModalOpen(true)}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Importuj z pliku</span>
              </button>
            </div>
          </section>
        ) : currentCard ? (
          <>
            <FlashcardView
              key={currentCard.id}
              card={currentCard}
              frontSide={currentFrontSide}
              isFlipped={session.isFlipped}
              accent={accent}
              onFlip={handleFlip}
            />

            <GradingControls
              isFlipped={session.isFlipped}
              currentIndex={session.currentIndex}
              queueLength={session.queue.length}
              onFlip={handleFlip}
              onPrev={handlePrev}
              onNext={handleNext}
              onGrade={handleGrade}
            />
          </>
        ) : (
          <SessionComplete
            deck={activeDeck}
            onRestartDeck={handleResetDeckProgress}
            onOpenDecks={() => openDeckModal('decks', false)}
          />
        )}

        {/* Quiet keyboard shortcut legend (desktop) */}
        <footer className="hidden sm:block mt-auto pt-4 text-center text-xs text-slate-400 dark:text-slate-500">
          Skróty: <span className="font-mono-ipa">Spacja</span> obróć ·{' '}
          <span className="font-mono-ipa">← / →</span> nawiguj ·{' '}
          <span className="font-mono-ipa">1 / 2 / 3</span> oceń po odwróceniu
        </footer>
      </main>

      {/* Deck Manager & Card Creation Modal */}
      {deckModalOpen && (
        <DeckManagerModal
          isOpen={deckModalOpen}
          initialTab={deckModalTab}
          focusNewDeck={deckModalFocusNew}
          decks={decks}
          activeDeckId={activeDeck.id}
          onClose={() => setDeckModalOpen(false)}
          onSelectDeck={(id) => selectDeck(id)}
          onCreateDeck={handleCreateDeck}
          onDeleteDeck={handleDeleteDeck}
          onAddCardsToDeck={handleAddCardsToDeck}
          onDeleteCard={handleDeleteCard}
          onSwitchToImport={() => {
            setDeckModalOpen(false);
            setImportModalOpen(true);
          }}
        />
      )}

      {/* File Import Modal */}
      {importModalOpen && (
        <FileImportModal
          isOpen={importModalOpen}
          decks={decks}
          activeDeckId={activeDeck.id}
          onClose={() => setImportModalOpen(false)}
          onConfirmNewDeck={handleImportNewDeck}
          onConfirmAddToExisting={handleImportToExisting}
        />
      )}
    </div>
  );
}
