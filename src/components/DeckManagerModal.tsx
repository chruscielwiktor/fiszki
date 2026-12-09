import { useMemo, useState } from 'react';
import { Check, FolderPlus, Layers, ListPlus, Plus, Trash2, Upload, X } from 'lucide-react';
import type { Deck, ParsedCardInput } from '../types/flashcard';
import { parseDelimitedText } from '../utils/parser';
import { calculateDeckProgress } from '../utils/studyLogic';

export type DeckModalTab = 'decks' | 'add' | 'paste' | 'cards';

interface DeckManagerModalProps {
  isOpen: boolean;
  initialTab: DeckModalTab;
  focusNewDeck?: boolean;
  decks: Deck[];
  activeDeckId: string;
  onClose: () => void;
  onSelectDeck: (deckId: string) => void;
  onCreateDeck: (name: string, description?: string) => string;
  onDeleteDeck: (deckId: string) => void;
  onAddCardsToDeck: (deckId: string, cards: ParsedCardInput[]) => void;
  onDeleteCard: (deckId: string, cardId: string) => void;
  onSwitchToImport: () => void;
}

export function DeckManagerModal({
  isOpen,
  initialTab,
  focusNewDeck = false,
  decks,
  activeDeckId,
  onClose,
  onSelectDeck,
  onCreateDeck,
  onDeleteDeck,
  onAddCardsToDeck,
  onDeleteCard,
  onSwitchToImport,
}: DeckManagerModalProps) {
  const [activeTab, setActiveTab] = useState<DeckModalTab>(initialTab);
  const [targetDeckId, setTargetDeckId] = useState<string>(activeDeckId);

  // Create deck form
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckDesc, setNewDeckDesc] = useState('');
  const [deckError, setDeckError] = useState('');

  // Single card form
  const [english, setEnglish] = useState('');
  const [polish, setPolish] = useState('');
  const [ipa, setIpa] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('');
  const [example, setExample] = useState('');
  const [examplePl, setExamplePl] = useState('');
  const [cardError, setCardError] = useState('');
  const [cardSuccess, setCardSuccess] = useState('');

  // Bulk paste form
  const [pasteText, setPasteText] = useState('');
  const [pasteFeedback, setPasteFeedback] = useState('');

  const parsedPaste = useMemo(() => {
    if (!pasteText.trim()) return null;
    return parseDelimitedText(pasteText, 'txt');
  }, [pasteText]);

  if (!isOpen) return null;

  const selectedDeck = decks.find((d) => d.id === targetDeckId) ?? decks[0];

  const handleCreateDeckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDeckName.trim();
    if (!trimmed) {
      setDeckError('Podaj nazwę nowego zestawu.');
      return;
    }
    const createdId = onCreateDeck(trimmed, newDeckDesc.trim() || undefined);
    setTargetDeckId(createdId);
    setNewDeckName('');
    setNewDeckDesc('');
    setDeckError('');
    setActiveTab('add');
  };

  const handleSingleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCardSuccess('');
    if (!english.trim() || !polish.trim()) {
      setCardError('Słówko po angielsku oraz polskie tłumaczenie są wymagane.');
      return;
    }
    onAddCardsToDeck(selectedDeck.id, [
      {
        english: english.trim(),
        polish: polish.trim(),
        ipa: ipa.trim() || undefined,
        partOfSpeech: partOfSpeech.trim() || undefined,
        example: example.trim() || undefined,
        examplePl: examplePl.trim() || undefined,
      },
    ]);
    setEnglish('');
    setPolish('');
    setIpa('');
    setPartOfSpeech('');
    setExample('');
    setExamplePl('');
    setCardError('');
    setCardSuccess(`Dodano fiszkę do zestawu „${selectedDeck.name}”.`);
  };

  const handleBulkPasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedPaste || !parsedPaste.ok) {
      return;
    }
    onAddCardsToDeck(selectedDeck.id, parsedPaste.cards);
    const count = parsedPaste.cards.length;
    setPasteText('');
    setPasteFeedback(`Dodano ${count} fiszek do zestawu „${selectedDeck.name}”.`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deck-manager-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h2
            id="deck-manager-title"
            className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
          >
            Zarządzanie zestawami i fiszkami
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij okno zarządzania zestawami"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Sekcje zarządzania zestawami"
          className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto"
        >
          {(
            [
              { id: 'decks', label: 'Zestawy', icon: Layers },
              { id: 'add', label: 'Dodaj fiszkę', icon: Plus },
              { id: 'paste', label: 'Wklej listę', icon: ListPlus },
              { id: 'cards', label: 'Słówka w talii', icon: FolderPlus },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(id);
                  setCardSuccess('');
                  setPasteFeedback('');
                }}
                className={`pb-3 px-2.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {activeTab === 'decks' && (
            <>
              {/* Create New Deck Form */}
              <form
                onSubmit={handleCreateDeckSubmit}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-3"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Utwórz nowy zestaw
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="new-deck-name"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Nazwa zestawu *
                    </label>
                    <input
                      id="new-deck-name"
                      type="text"
                      autoFocus={focusNewDeck}
                      value={newDeckName}
                      onChange={(e) => {
                        setNewDeckName(e.target.value);
                        if (deckError) setDeckError('');
                      }}
                      placeholder="np. Czasowniki nieregularne"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-deck-desc"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Krótki opis (opcjonalnie)
                    </label>
                    <input
                      id="new-deck-desc"
                      type="text"
                      value={newDeckDesc}
                      onChange={(e) => setNewDeckDesc(e.target.value)}
                      placeholder="np. Powtórka przed egzaminem"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
                {deckError && (
                  <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                    {deckError}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onSwitchToImport}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Lub zaimportuj zestaw z pliku (.csv / .txt / .json)</span>
                  </button>
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Utwórz zestaw
                  </button>
                </div>
              </form>

              {/* Deck List */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Twoje zestawy ({decks.length})
                </h3>
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {decks.map((deck) => {
                    const stats = calculateDeckProgress(deck);
                    const isActive = deck.id === activeDeckId;
                    return (
                      <li
                        key={deck.id}
                        className={`p-4 flex items-center justify-between gap-4 ${
                          isActive
                            ? 'bg-blue-50/70 dark:bg-blue-950/25'
                            : 'bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                              {deck.name}
                            </span>
                            {isActive && (
                              <span className="text-xs font-medium text-blue-600 dark:text-blue-400 shrink-0">
                                · Aktywna
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {stats.total} fiszek · Opanowano {stats.mastered}/{stats.total} ({stats.percentage}%)
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {!isActive && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectDeck(deck.id);
                                onClose();
                              }}
                              className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              Ucz się
                            </button>
                          )}
                          {decks.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeleteDeck(deck.id)}
                              aria-label={`Usuń zestaw ${deck.name}`}
                              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </>
          )}

          {(activeTab === 'add' || activeTab === 'paste' || activeTab === 'cards') && (
            <div>
              <label
                htmlFor="target-deck-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Wybrana talia
              </label>
              <select
                id="target-deck-select"
                value={selectedDeck.id}
                onChange={(e) => {
                  setTargetDeckId(e.target.value);
                  setCardSuccess('');
                  setPasteFeedback('');
                }}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.cards.length} fiszek)
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'add' && (
            <form onSubmit={handleSingleCardSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="card-english"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Słówko lub zwrot (EN) *
                  </label>
                  <input
                    id="card-english"
                    type="text"
                    value={english}
                    onChange={(e) => {
                      setEnglish(e.target.value);
                      if (cardError) setCardError('');
                    }}
                    placeholder="np. resilient"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="card-polish"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Tłumaczenie (PL) *
                  </label>
                  <input
                    id="card-polish"
                    type="text"
                    value={polish}
                    onChange={(e) => {
                      setPolish(e.target.value);
                      if (cardError) setCardError('');
                    }}
                    placeholder="np. odporny, wytrzymały"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="card-ipa"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Zapis fonetyczny IPA (opcjonalnie)
                  </label>
                  <input
                    id="card-ipa"
                    type="text"
                    value={ipa}
                    onChange={(e) => setIpa(e.target.value)}
                    placeholder="np. /rɪˈzɪliənt/"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-ipa text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="card-pos"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Kategoria gramatyczna (opcjonalnie)
                  </label>
                  <input
                    id="card-pos"
                    type="text"
                    value={partOfSpeech}
                    onChange={(e) => setPartOfSpeech(e.target.value)}
                    placeholder="np. przymiotnik, czasownik"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="card-example-en"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  Zdanie przykładowe po angielsku (opcjonalnie)
                </label>
                <input
                  id="card-example-en"
                  type="text"
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  placeholder="np. Local businesses proved remarkably resilient."
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="card-example-pl"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                >
                  Tłumaczenie zdania przykładowego (opcjonalnie)
                </label>
                <input
                  id="card-example-pl"
                  type="text"
                  value={examplePl}
                  onChange={(e) => setExamplePl(e.target.value)}
                  placeholder="np. Lokalne firmy okazały się niezwykle odporne."
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {cardError && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {cardError}
                </p>
              )}
              {cardSuccess && (
                <p
                  role="status"
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{cardSuccess}</span>
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Dodaj fiszkę
                </button>
              </div>
            </form>
          )}

          {activeTab === 'paste' && (
            <form onSubmit={handleBulkPasteSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="bulk-paste-textarea"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Wklej listę słówek (każda fiszka w nowej linii)
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  Format: <code className="font-mono-ipa">angielski; polski; opcjonalny przykład; tłumaczenie przykładu</code> (obsługiwane separatory: <code className="font-mono-ipa">;</code>, tabulator, <code className="font-mono-ipa">-</code>, <code className="font-mono-ipa">,</code>).
                </p>
                <textarea
                  id="bulk-paste-textarea"
                  rows={6}
                  value={pasteText}
                  onChange={(e) => {
                    setPasteText(e.target.value);
                    setPasteFeedback('');
                  }}
                  placeholder={'resilient; odporny; She is very resilient.; Jest bardzo odporna.\nnegotiate; negocjować\ndeadline - ostateczny termin'}
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {parsedPaste && !parsedPaste.ok && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {parsedPaste.error}
                </p>
              )}

              {parsedPaste && parsedPaste.ok && (
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Rozpoznano poprawnie: <strong>{parsedPaste.cards.length}</strong> fiszek
                  {parsedPaste.skippedLines > 0 && ` (pominięto niepełne wiersze: ${parsedPaste.skippedLines})`}
                </p>
              )}

              {pasteFeedback && (
                <p
                  role="status"
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{pasteFeedback}</span>
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!parsedPaste || !parsedPaste.ok}
                  className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Dodaj wklejone fiszki
                </button>
              </div>
            </form>
          )}

          {activeTab === 'cards' && (
            <div className="space-y-3">
              {selectedDeck.cards.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
                  Ta talia nie ma jeszcze żadnych fiszek. Dodaj pierwsze słówka w zakładce „Dodaj fiszkę”.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {selectedDeck.cards.map((card) => (
                    <li
                      key={card.id}
                      className="px-4 py-3 flex items-center justify-between gap-4 bg-white dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-semibold text-sm text-slate-900 dark:text-white">
                            {card.english}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            —
                          </span>
                          <span className="text-sm text-slate-600 dark:text-slate-300">
                            {card.polish}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {card.status === 'mastered'
                            ? 'Opanowane'
                            : card.status === 'hard'
                              ? 'Trudne'
                              : 'Do nauki'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(selectedDeck.id, card.id)}
                        aria-label={`Usuń fiszkę ${card.english}`}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
